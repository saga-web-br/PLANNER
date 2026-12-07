import { useEffect, useState, type FormEvent } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { mensagemDeErro } from "@/features/agendamento/erro";
import * as wmsApi from "./api";
import { SituacaoRespostaWms, type ConectorWmsEntrada } from "./api";

interface FormConectorWmsProps {
  idcSite: number;
  rotuloSalvar: string;
  onSalvo: () => void;
  onCancelar: () => void;
}

interface Retorno {
  ok: boolean;
  texto: string;
}

/** Endereço e credencial da API do WMS de um site. */
export function FormConectorWms({ idcSite, rotuloSalvar, onSalvo, onCancelar }: FormConectorWmsProps) {
  const [conector, setConector] = useState<ConectorWmsEntrada | null>(null);
  const [temSenha, setTemSenha] = useState(false);
  const [ocupado, setOcupado] = useState<"testando" | "salvando" | null>(null);
  const [retorno, setRetorno] = useState<Retorno | null>(null);

  useEffect(() => {
    let ativo = true;
    wmsApi
      .obterConector(idcSite)
      .then((c) => {
        if (!ativo) return;
        setConector({ url: c.url ?? "", usuario: c.usuario ?? "", senha: "" });
        setTemSenha(c.temSenha);
      })
      .catch((e) => ativo && setRetorno({ ok: false, texto: mensagemDeErro(e, "Erro ao carregar o conector.") }));
    return () => {
      ativo = false;
    };
  }, [idcSite]);

  const alterar = (campo: keyof ConectorWmsEntrada, valor: string) => {
    setConector((atual) => atual && { ...atual, [campo]: valor });
    setRetorno(null);
  };

  const testar = async () => {
    if (!conector) return;
    setOcupado("testando");
    setRetorno(null);
    try {
      const r = await wmsApi.testarConector(idcSite, conector);
      const ok = r.situacao === SituacaoRespostaWms.Sucesso;
      setRetorno({ ok, texto: ok ? "Conexão com o WMS funcionando." : (r.mensagem ?? "O WMS não respondeu como esperado.") });
    } catch (e) {
      setRetorno({ ok: false, texto: mensagemDeErro(e, "Erro ao testar a conexão.") });
    } finally {
      setOcupado(null);
    }
  };

  const salvar = async (evento: FormEvent) => {
    evento.preventDefault();
    if (!conector) return;
    setOcupado("salvando");
    setRetorno(null);
    try {
      await wmsApi.salvarConector(idcSite, conector);
      onSalvo();
    } catch (e) {
      setRetorno({ ok: false, texto: mensagemDeErro(e, "Erro ao salvar o conector.") });
      setOcupado(null);
    }
  };

  return (
    <form onSubmit={salvar} className="tw:flex tw:flex-col tw:gap-4">
      {conector ? (
        <>
          <div className="tw:flex tw:flex-col tw:gap-2">
            <Label htmlFor="wms-url">URL da API do WMS</Label>
            <Input
              id="wms-url"
              value={conector.url}
              maxLength={150}
              placeholder="http://servidor:8091"
              autoComplete="off"
              onChange={(e) => alterar("url", e.target.value)}
            />
            <p className="tw:m-0 tw:text-xs tw:text-muted-foreground">
              Em branco, o site deixa de avisar o WMS.
            </p>
          </div>
          <div className="tw:grid tw:gap-4 tw:sm:grid-cols-2">
            <div className="tw:flex tw:flex-col tw:gap-2">
              <Label htmlFor="wms-usuario">Usuário</Label>
              <Input
                id="wms-usuario"
                value={conector.usuario}
                maxLength={100}
                autoComplete="off"
                onChange={(e) => alterar("usuario", e.target.value)}
              />
            </div>
            <div className="tw:flex tw:flex-col tw:gap-2">
              <Label htmlFor="wms-senha">Senha</Label>
              <Input
                id="wms-senha"
                type="password"
                value={conector.senha}
                maxLength={100}
                placeholder={temSenha ? "Manter a senha gravada" : undefined}
                autoComplete="new-password"
                onChange={(e) => alterar("senha", e.target.value)}
              />
            </div>
          </div>
        </>
      ) : (
        !retorno && <Skeleton className="tw:h-36 tw:w-full" />
      )}

      {retorno && (
        <p
          role="status"
          className={
            retorno.ok
              ? "tw:m-0 tw:flex tw:gap-2 tw:rounded-md tw:bg-muted tw:p-3 tw:text-sm"
              : "tw:m-0 tw:flex tw:gap-2 tw:rounded-md tw:bg-destructive/10 tw:p-3 tw:text-sm tw:text-destructive"
          }
        >
          {retorno.ok ? (
            <CircleCheck className="tw:mt-0.5 tw:size-4 tw:shrink-0" />
          ) : (
            <CircleAlert className="tw:mt-0.5 tw:size-4 tw:shrink-0" />
          )}
          {retorno.texto}
        </p>
      )}

      <div className="tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
        <Button
          type="button"
          variant="outline"
          className="tw:mr-auto"
          onClick={testar}
          disabled={!conector?.url.trim() || ocupado !== null}
        >
          {ocupado === "testando" ? "Testando…" : "Testar conexão"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancelar} disabled={ocupado === "salvando"}>
          Cancelar
        </Button>
        <Button type="submit" disabled={!conector || ocupado !== null}>
          {ocupado === "salvando" ? "Salvando…" : rotuloSalvar}
        </Button>
      </div>
    </form>
  );
}
