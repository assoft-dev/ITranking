/** Textos de ajuda / erro: ver ValidacaoHelp.ts. */

/** Padrão pragmático para e-mail (não cobre 100% da RFC, suficiente para formulários). */
const EMAIL_REGEX =
    /^[a-zA-Z0-9.!#$%&'+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

/**
 * Indica se a string é um e-mail aceitável (após trim).
 */
export function validarEmail(email: string): boolean {
    const s = email.trim();
    if (!s) return false;
    return EMAIL_REGEX.test(s);
}

export const MENSAGEM_ERRO_EMAIL = "E-mail inválido.";

/** Textos de ajuda / erro: ver ValidacaoHelp.ts. */

/** NIF aceite explicitamente (caso de teste / contribuinte genérico). */
const NIF_ESPECIAL = '999999999';

/** Ex.: 005012861CC045 — 9 dígitos + CC + dígitos (prefixo com 8 ou 9 dígitos antes das 2 letras). */
const NIF_COM_LETRAS = /^[0-9]{8,9}[A-Za-z]{2}[0-9]+$/;

/**
 * Valida NIF angolano (regras de formulário):
 * - *Especial:* 999999999 é sempre válido.
 * - *Empresa (coletiva):* 9 a 12 caracteres, apenas dígitos.
 * - *Com letras:* 8 ou 9 dígitos iniciais, depois *2 letras* (ex.: posições após o bloco numérico), depois *apenas dígitos* até ao fim (ex.: 005012861CC045).
 */
export function validarNif(nif: string): boolean {
    const s = nif.trim();
    if (!s) return false;
    if (s === NIF_ESPECIAL) return true;

    if (NIF_COM_LETRAS.test(s)) return true;

    const len = s.length;
    if (len < 9 || len > 12) return false;
    return /^[0-9]+$/.test(s);
}

/** Mensagem para `Form` / UI quando `validarNif` falha (NIF opcional: só valida se preenchido). */
export const MENSAGEM_ERRO_NIF =
    "NIF inválido. Use 9 a 12 dígitos (empresa), o formato com duas letras após os dígitos iniciais, ou 999999999.";

/** Número de telefone internacional (ex.: react-phone-number-input / libphonenumber). */
export const MENSAGEM_ERRO_TELEMOVEL =
    "Indique um número válido com indicativo.";

/** Textos de ajuda / erro: ver ValidacaoHelp.ts. */

export type AnalisePassword = {
    /** Mínimo 4 caracteres */
    comprimentoOk: boolean;
    /** Pelo menos um carácter que não é letra nem dígito */
    especialOk: boolean;
    /** Pelo menos uma letra maiúscula (A–Z) */
    maiusculaOk: boolean;
    /** Pelo menos uma letra minúscula (a–z) */
    minusculaOk: boolean;
};

/**
 * Estado de cada regra da palavra-passe (para UI: pontos por etapa).
 */
export function analisarPassword(password: string): AnalisePassword {
    const s = typeof password === 'string' ? password : '';
    return {
        comprimentoOk: s.length >= 4,
        especialOk: /[^a-zA-Z0-9]/.test(s),
        maiusculaOk: /[A-Z]/.test(s),
        minusculaOk: /[a-z]/.test(s),
    };
}

/**
 * Valida uma password com as seguintes regras:
 * - Mínimo de 4 caracteres
 * - Pelo menos um carácter especial
 * - Pelo menos uma letra maiúscula e uma minúscula
 *
 * @param password string
 * @returns boolean
 */
export function validarPassword(password: string): boolean {
    const a = analisarPassword(password);
    return (
        a.comprimentoOk &&
        a.especialOk &&
        a.maiusculaOk &&
        a.minusculaOk
    );
}

/**
 * Valida um campo Website (URL completa).
 * Aceita URLs que comecem com http:// ou https:// e tenham estrutura válida.
 */
export function validarWebsite(valor: string): boolean {
    if (typeof valor !== "string") return false;
    const s = valor.trim();
    if (s === "") return false;
    const pattern = /^(https?:\/\/)[\w\-]+(\.[\w\-]+)+([\/#?]?.*)$/i;
    return pattern.test(s);
}

/**
 * Valida o texto do campo quando o UI usa `Input` com `addonBefore="https://"`
 * (só host e caminho, sem esquema) ou uma URL completa colada pelo utilizador.
 */
export function validarWebsiteComPrefixoHttps(valor: string): boolean {
    if (typeof valor !== "string") return false;
    const s = valor.trim();
    if (s === "") return false;
    if (validarWebsite(s)) return true;
    return /^[\w.-]+(?:\.[\w.-]+)+(?:[\/#?:][^\s]*)?$/i.test(s);
}

/** Remove esquema para mostrar no campo com prefixo fixo `https://`. */
export function stripWebsiteSchemeParaCampo(
    url: string | null | undefined,
): string {
    if (url == null || url === "") return "";
    return String(url).trim().replace(/^https?:\/\//i, "");
}

/** Garante `https://` ao gravar (campo sem esquema ou URL http). */
export function garantirWebsiteHttps(valor: string | null | undefined): string | null {
    const s = valor?.trim();
    if (!s) return null;
    if (/^https:\/\//i.test(s)) return s;
    if (/^http:\/\//i.test(s)) return s.replace(/^http:/i, "https:");
    return `https://${s}`;
}

export const MENSAGEM_ERRO_WEBSITE =
    "Website inválido. Use um domínio (ex.: empresa.ao) ou URL completa com https://.";

export const MENSAGEM_ERRO_WEBSITE_HOST = MENSAGEM_ERRO_WEBSITE;