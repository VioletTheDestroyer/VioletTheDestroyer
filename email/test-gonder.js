/*
  İade e-postasını GÜVENLİ bir test kutusuna gönderir.
  Gerçek gelen kutularına değil — Mailtrap gibi bir "sandbox" SMTP'ye gider,
  orada e-postanın nasıl göründüğünü (Gmail/Outlook önizlemesiyle) test edersin.

  Kurulum:
    npm init -y
    npm install nodemailer
  Çalıştırma:
    node test-gonder.js

  Mailtrap: https://mailtrap.io (ücretsiz) -> "Email Testing" -> Inbox -> SMTP
  bilgilerini aşağıya yapıştır. Mailtrap e-postayı DIŞARI GÖNDERMEZ, sadece
  senin görüp test etmen için yakalar.
*/

const fs = require('fs');
const nodemailer = require('nodemailer');

// 1) Şablonu oku ve placeholder'ları doldur
let html = fs.readFileSync(__dirname + '/iade-onay.html', 'utf8');
const veri = {
  MARKA_ADI:     'Örnek Mağaza',
  MUSTERI_ADI:   'Deniz Yılmaz',
  SIPARIS_NO:    'SP-2026-004827',
  ISLEM_NO:      'IADE-19321',
  IADE_TUTARI:   '249,90 TL',
  ODEME_YONTEMI: 'Kredi Kartı **** 4821',
  DESTEK_LINK:   'https://ornek-magaza.example/siparislerim',
  DESTEK_EPOSTA: 'destek@ornek-magaza.example',
  DESTEK_TELEFON:'0850 000 00 00',
  SIRKET_ADRESI: 'Örnek Mah. Örnek Cad. No:1, İstanbul',
};
for (const [k, v] of Object.entries(veri)) {
  html = html.replaceAll(`{{${k}}}`, v);
}

// 2) Mailtrap sandbox SMTP (kendi bilgilerinle değiştir)
const transporter = nodemailer.createTransport({
  host: 'sandbox.smtp.mailtrap.io',
  port: 2525,
  auth: {
    user: 'MAILTRAP_KULLANICI',   // Mailtrap panelinden
    pass: 'MAILTRAP_SIFRE',
  },
});

// 3) Gönder
transporter.sendMail({
  from: '"Örnek Mağaza" <bildirim@ornek-magaza.example>',
  to: 'test@inbox.mailtrap.io',   // Mailtrap test adresin
  subject: `İade talebiniz alındı — ${veri.SIPARIS_NO}`,
  html,
}).then(info => {
  console.log('Gönderildi. Mailtrap gelen kutunu kontrol et:', info.messageId);
}).catch(err => {
  console.error('Hata:', err.message);
});
