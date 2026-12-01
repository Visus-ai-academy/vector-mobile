import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { type ClienteDaApi, criarClienteDaApi } from '@/lib/api/cliente';
import { PERFIS, type Perfil, type TokensDaSessao } from '@/lib/api/contrato';
import { apagarCache } from '@/lib/cache/mmkvCifrado';
import { lerAmbiente } from '@/lib/config/ambiente';
import { exigirModoDeDesenvolvimento } from '@/lib/config/modoDeDesenvolvimento';
import {
  armazenamentoDaSessao,
  lerPerfilAtivo,
  perfisComSessaoNoAparelho,
  salvarPerfilAtivo,
} from '@/lib/sessao/armazenamento';
import { desbloquear } from '@/lib/sessao/biometria';

interface ValorDaSessao {
  carregando: boolean;
  perfilAtivo: Perfil | null;
  /** Perfis com sessão válida neste aparelho. */
  perfisAutenticados: Perfil[];
  /** Área aberta pelo modo de desenvolvimento, sem login e sem token. */
  semLogin: boolean;
  cliente(perfil: Perfil): ClienteDaApi;
  entrar(tokens: TokensDaSessao): Promise<void>;
  sair(perfil?: Perfil): Promise<void>;
  trocarPerfil(perfil: Perfil): Promise<boolean>;
  abrirSemLogin(perfil: Perfil): void;
}

const SessaoContext = createContext<ValorDaSessao | null>(null);

export function SessaoProvider({ children }: { children: ReactNode }) {
  const [carregando, setCarregando] = useState(true);
  const [perfilAtivo, setPerfilAtivo] = useState<Perfil | null>(null);
  const [perfisAutenticados, setPerfisAutenticados] = useState<Perfil[]>([]);
  const [semLogin, setSemLogin] = useState(false);

  const aoEncerrarSessao = useCallback((perfil: Perfil) => {
    setPerfisAutenticados((atuais) => atuais.filter((p) => p !== perfil));
    setPerfilAtivo((atual) => (atual === perfil ? null : atual));
    void apagarCache(perfil);
  }, []);

  // Um cliente por perfil, criado uma vez: o token de acesso de cada um vive só dentro dele.
  const clientes = useRef<Record<Perfil, ClienteDaApi> | null>(null);
  const cliente = useCallback(
    (perfil: Perfil) => {
      if (!clientes.current) {
        const { urlDaApi } = lerAmbiente();
        clientes.current = Object.fromEntries(
          PERFIS.map((p) => [
            p,
            criarClienteDaApi({
              perfil: p,
              urlBase: urlDaApi,
              armazenamento: armazenamentoDaSessao,
              aoEncerrarSessao,
            }),
          ]),
        ) as Record<Perfil, ClienteDaApi>;
      }
      return clientes.current[perfil];
    },
    [aoEncerrarSessao],
  );

  useEffect(() => {
    let cancelado = false;
    void (async () => {
      const perfis = await perfisComSessaoNoAparelho();
      const salvo = await lerPerfilAtivo();
      if (cancelado) return;
      setPerfisAutenticados(perfis);
      setPerfilAtivo(salvo && perfis.includes(salvo) ? salvo : (perfis[0] ?? null));
      setCarregando(false);
    })();
    return () => {
      cancelado = true;
    };
  }, []);

  const entrar = useCallback(
    async (tokens: TokensDaSessao) => {
      await cliente(tokens.perfil).iniciarSessao(tokens);
      await salvarPerfilAtivo(tokens.perfil);
      setSemLogin(false);
      setPerfisAutenticados((atuais) =>
        atuais.includes(tokens.perfil) ? atuais : [...atuais, tokens.perfil],
      );
      setPerfilAtivo(tokens.perfil);
    },
    [cliente],
  );

  const sair = useCallback(
    async (perfil?: Perfil) => {
      if (semLogin) {
        setSemLogin(false);
        setPerfilAtivo(null);
        return;
      }
      const alvo = perfil ?? perfilAtivo;
      if (!alvo) return;
      await cliente(alvo).encerrarSessao();
      await apagarCache(alvo);
      const restantes = perfisAutenticados.filter((p) => p !== alvo);
      const proximo = perfilAtivo === alvo ? (restantes[0] ?? null) : perfilAtivo;
      await salvarPerfilAtivo(proximo);
      setPerfisAutenticados(restantes);
      setPerfilAtivo(proximo);
    },
    [cliente, perfilAtivo, perfisAutenticados, semLogin],
  );

  const trocarPerfil = useCallback(
    async (perfil: Perfil) => {
      if (!perfisAutenticados.includes(perfil)) return false;
      const resultado = await desbloquear();
      if (resultado === 'recusado') return false;
      await salvarPerfilAtivo(perfil);
      setPerfilAtivo(perfil);
      return true;
    },
    [perfisAutenticados],
  );

  const abrirSemLogin = useCallback((perfil: Perfil) => {
    exigirModoDeDesenvolvimento();
    setSemLogin(true);
    setPerfilAtivo(perfil);
  }, []);

  const valor = useMemo<ValorDaSessao>(
    () => ({
      carregando,
      perfilAtivo,
      perfisAutenticados,
      semLogin,
      cliente,
      entrar,
      sair,
      trocarPerfil,
      abrirSemLogin,
    }),
    [
      carregando,
      perfilAtivo,
      perfisAutenticados,
      semLogin,
      cliente,
      entrar,
      sair,
      trocarPerfil,
      abrirSemLogin,
    ],
  );

  return <SessaoContext.Provider value={valor}>{children}</SessaoContext.Provider>;
}

export function useSessao(): ValorDaSessao {
  const valor = useContext(SessaoContext);
  if (!valor) throw new Error('useSessao precisa estar dentro de <SessaoProvider>.');
  return valor;
}
