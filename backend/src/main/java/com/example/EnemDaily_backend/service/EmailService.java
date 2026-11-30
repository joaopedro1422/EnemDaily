package com.example.EnemDaily_backend.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

import java.io.UnsupportedEncodingException;

/**
 * E-mails transacionais do enem.daily. Todos usam o mesmo layout (tabelas e estilos inline, sem imagens externas,
 * para renderizar igual no Gmail, Outlook e apps de celular).
 */
@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    static final String TINTA = "#121A33";
    static final String TINTA_2 = "#4A536B";
    static final String TINTA_3 = "#626A80";
    static final String CANETA = "#2836C6";
    static final String CANETA_SUAVE = "#E6E8FB";
    static final String PAPEL = "#F3F5F9";
    static final String PAUTA = "#D9DEE8";
    static final String FONTE = "&quot;Helvetica Neue&quot;,Helvetica,Arial,sans-serif";

    private final JavaMailSender mail;
    private final String remetente;
    private final String caixaContato;

    public EmailService(JavaMailSender mail,
                        @Value("${spring.mail.username:enemdaily@gmail.com}") String remetente,
                        @Value("${enemdaily.contato.email:enemdaily@gmail.com}") String caixaContato) {
        this.mail = mail;
        this.remetente = remetente;
        this.caixaContato = caixaContato;
    }

    // ---------------------------------------------------------------- envios

    public void enviarCodigoRecuperacao(String destinatario, String codigo, int minutos) {
        enviar(destinatario, null, "Seu código: " + codigo, htmlRecuperacao(codigo, minutos));
    }

    /** Mensagem da página de contato. Chega na caixa do enem.daily; "Responder" vai direto para quem escreveu. */
    public void enviarContato(String nome, String email, String assunto, String mensagem, String usuario) {
        enviar(caixaContato, new String[]{email, nome}, "[Contato] " + assunto + " · " + nome, htmlContato(nome, email, assunto, mensagem, usuario));
    }

    static String htmlRecuperacao(String codigo, int minutos) {
        String corpo = titulo("Redefinir sua senha")
                + paragrafo("Use o código abaixo no enem.daily para criar uma nova senha.")
                + "<tr><td align='center' style='padding:8px 0 26px;'>"
                + "<div style='display:inline-block;padding:16px 16px 16px 26px;border-radius:16px;background:" + CANETA_SUAVE + ";"
                + "font-family:" + FONTE + ";font-size:36px;line-height:1;font-weight:800;letter-spacing:10px;color:" + CANETA + ";'>"
                + esc(codigo) + "</div></td></tr>"
                + paragrafo("O código vale por " + minutos + " minutos.")
                + rodapeInterno("Se não foi você que pediu, pode ignorar este e-mail. Sua senha continua a mesma.");
        return layout("Seu código para redefinir a senha é " + codigo, corpo);
    }

    static String htmlContato(String nome, String email, String assunto, String mensagem, String usuario) {
        String linhas = linhaDado("Nome", nome) + linhaDado("E-mail", email)
                + (usuario != null ? linhaDado("Usuário", "@" + usuario) : linhaDado("Usuário", "sem conta logada"))
                + linhaDado("Assunto", assunto);
        String corpo = titulo("Nova mensagem de contato")
                + "<tr><td style='padding:0 0 18px;'><table role='presentation' width='100%' cellspacing='0' cellpadding='0'>" + linhas + "</table></td></tr>"
                + "<tr><td style='padding:16px 18px;border-radius:14px;background:" + PAPEL + ";font-family:" + FONTE + ";font-size:15px;line-height:1.6;color:" + TINTA + ";'>"
                + esc(mensagem).replace("\n", "<br>") + "</td></tr>";
        return layout("Mensagem de " + nome, corpo);
    }

    // ---------------------------------------------------------------- layout

    static String layout(String preheader, String corpo) {
        return "<!doctype html><html lang='pt-BR'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>"
                + "<meta name='color-scheme' content='light'><title>enem.daily</title></head>"
                + "<body style='margin:0;padding:0;background:" + PAPEL + ";'>"
                + "<div style='display:none;max-height:0;overflow:hidden;opacity:0;'>" + esc(preheader) + "</div>"
                + "<table role='presentation' width='100%' cellspacing='0' cellpadding='0' style='background:" + PAPEL + ";'><tr><td align='center' style='padding:32px 16px;'>"
                + "<table role='presentation' width='100%' cellspacing='0' cellpadding='0' style='max-width:480px;'>"
                + "<tr><td align='center' style='padding:0 0 22px;'>" + marca() + "</td></tr>"
                + "<tr><td style='background:#FFFFFF;border:1px solid " + PAUTA + ";border-radius:24px;padding:34px 28px 30px;'>"
                + "<table role='presentation' width='100%' cellspacing='0' cellpadding='0'>" + corpo + "</table></td></tr>"
                + "<tr><td align='center' style='padding:22px 8px 0;font-family:" + FONTE + ";font-size:12px;line-height:1.5;color:" + TINTA_3 + ";'>"
                + "enem.daily · 4 questões por dia, todo dia</td></tr>"
                + "</table></td></tr></table></body></html>";
    }

    /** Wordmark em texto: quatro bolinhas + "enem.daily" com o ponto azul. */
    private static String marca() {
        String bola = "<td style='width:9px;height:9px;padding:1px;'><div style='width:7px;height:7px;border:2px solid " + CANETA + ";border-radius:50%;'></div></td>";
        return "<table role='presentation' cellspacing='0' cellpadding='0'><tr>"
                + "<td style='padding-right:8px;vertical-align:middle;'><table role='presentation' cellspacing='0' cellpadding='0'>"
                + "<tr>" + bola + bola + "</tr><tr>" + bola + bola + "</tr></table></td>"
                + "<td style='vertical-align:middle;font-family:" + FONTE + ";font-size:24px;font-weight:800;letter-spacing:-0.8px;color:" + TINTA + ";'>"
                + "enem<span style='color:" + CANETA + ";'>.</span>daily</td></tr></table>";
    }

    private static String titulo(String t) {
        return "<tr><td align='center' style='padding:0 0 10px;font-family:" + FONTE + ";font-size:24px;line-height:1.25;font-weight:800;letter-spacing:-0.6px;color:" + TINTA + ";'>" + esc(t) + "</td></tr>";
    }

    private static String paragrafo(String t) {
        return "<tr><td align='center' style='padding:0 0 18px;font-family:" + FONTE + ";font-size:15.5px;line-height:1.55;color:" + TINTA_2 + ";'>" + esc(t) + "</td></tr>";
    }

    private static String rodapeInterno(String t) {
        return "<tr><td align='center' style='padding:18px 0 0;border-top:1px solid " + PAUTA + ";font-family:" + FONTE + ";font-size:13px;line-height:1.5;color:" + TINTA_3 + ";'>" + esc(t) + "</td></tr>";
    }

    private static String linhaDado(String rotulo, String valor) {
        return "<tr><td style='padding:5px 0;width:92px;vertical-align:top;font-family:" + FONTE + ";font-size:13px;font-weight:700;color:" + TINTA_3 + ";'>" + esc(rotulo) + "</td>"
                + "<td style='padding:5px 0;font-family:" + FONTE + ";font-size:14.5px;color:" + TINTA + ";word-break:break-word;'>" + esc(valor) + "</td></tr>";
    }

    static String esc(String s) {
        return s == null ? "" : HtmlUtils.htmlEscape(s, "UTF-8");
    }

    // ---------------------------------------------------------------- envio

    /** responderPara: {email, nome} ou null. */
    private void enviar(String para, String[] responderPara, String assunto, String html) {
        try {
            MimeMessage msg = mail.createMimeMessage();
            MimeMessageHelper h = new MimeMessageHelper(msg, true, "UTF-8");
            h.setFrom(new InternetAddress(remetente, "enem.daily", "UTF-8"));
            h.setTo(para);
            if (responderPara != null) h.setReplyTo(new InternetAddress(responderPara[0], responderPara[1], "UTF-8"));
            h.setSubject(assunto);
            h.setText(html, true);
            mail.send(msg);
        } catch (MessagingException | UnsupportedEncodingException | MailException e) {
            log.error("Falha ao enviar e-mail '{}' para {}: {}", assunto, para, e.toString());
            throw new RuntimeException("Falha ao enviar e-mail", e);
        }
    }
}
