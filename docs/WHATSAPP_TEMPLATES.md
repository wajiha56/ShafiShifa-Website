# Shafi Shifa (شافی شفا): WhatsApp templates

Create this in **WhatsApp Manager → Message templates**. When Meta approves it, put its name in `WHATSAPP_CHECKIN_TEMPLATE`.

## Daily 8:30 AM clinic check-in

- **Name:** `shafi_shifa_daily_checkin`
- **Category:** Utility
- **Language:** English (the server sends `en`, so do not choose English US or UK). The body has both languages.
- **Sample values:** `{{1}}` = City Care Clinic, `{{2}}` = Model Town
- **Button:** one Quick reply button, text `Confirm open today`

Body, ready to paste:

```text
Assalam-o-Alaikum {{1}}, {{2}}.
Is your clinic open today? Tap the button before 9:00 AM to show it as open on Shafi Shifa. Reply STOP to stop these messages.

السلام علیکم۔ کیا آج آپ کا کلینک کھلا ہے؟ شافی شفا پر کھلا دکھانے کے لیے صبح 9:00 بجے سے پہلے بٹن دبائیں۔ یہ پیغامات روکنے کے لیے STOP لکھیں۔
```

## Provider decision

Put its name in `WHATSAPP_DECISION_TEMPLATE`. The admin's note is never sent.

- **Name:** `shafi_shifa_provider_decision`
- **Category:** Utility
- **Language:** English
- **Sample values:** `{{1}}` = approved, `{{2}}` = منظور ہو گئی ہے
- **Button:** none

```text
Shafi Shifa: the decision on your provider application is: {{1}}. Reply STOP to stop messages.

شافی شفا: آپ کی درخواست {{2}}۔ پیغامات روکنے کے لیے STOP لکھیں۔
```
