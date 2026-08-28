<!DOCTYPE html>
<html lang="pl">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Nowa wiadomość z formularza — {{ $topicLabel }}</title>
</head>
<body style="margin:0; padding:24px; background-color:#faf7f2; font-family:Arial, Helvetica, sans-serif; color:#2b2622; font-size:15px; line-height:1.6;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px; margin:0 auto; background-color:#ffffff; border:1px solid #e7e0d6; border-radius:8px;">
        <tr>
            <td style="padding:24px 24px 8px 24px;">
                <h1 style="margin:0 0 4px 0; font-size:20px; line-height:1.3; color:#2b2622;">Nowa wiadomość z formularza kontaktowego</h1>
                <p style="margin:0; font-size:13px; color:#7a7168;">DK DOG — dkdog.pl/kontakt</p>
            </td>
        </tr>
        <tr>
            <td style="padding:16px 24px 0 24px;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse; font-size:15px;">
                    <tr>
                        <th align="left" style="padding:8px 12px 8px 0; width:180px; vertical-align:top; color:#7a7168; font-weight:normal;">Imię i nazwisko</th>
                        <td style="padding:8px 0; vertical-align:top;">{{ $contactMessage->name }}</td>
                    </tr>
                    <tr>
                        <th align="left" style="padding:8px 12px 8px 0; vertical-align:top; color:#7a7168; font-weight:normal;">E-mail</th>
                        <td style="padding:8px 0; vertical-align:top;">
                            <a href="mailto:{{ $contactMessage->email }}" style="color:#b4552d;">{{ $contactMessage->email }}</a>
                        </td>
                    </tr>
                    <tr>
                        <th align="left" style="padding:8px 12px 8px 0; vertical-align:top; color:#7a7168; font-weight:normal;">Telefon</th>
                        <td style="padding:8px 0; vertical-align:top;">{{ $contactMessage->phone ?: '—' }}</td>
                    </tr>
                    <tr>
                        <th align="left" style="padding:8px 12px 8px 0; vertical-align:top; color:#7a7168; font-weight:normal;">Temat</th>
                        <td style="padding:8px 0; vertical-align:top;">{{ $topicLabel }}</td>
                    </tr>
                    <tr>
                        <th align="left" style="padding:8px 12px 8px 0; vertical-align:top; color:#7a7168; font-weight:normal;">Data</th>
                        <td style="padding:8px 0; vertical-align:top;">{{ optional($contactMessage->created_at)->format('d.m.Y H:i') }}</td>
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td style="padding:16px 24px 24px 24px;">
                <h2 style="margin:0 0 8px 0; font-size:16px; color:#2b2622;">Wiadomość</h2>
                <div style="padding:16px; background-color:#faf7f2; border:1px solid #e7e0d6; border-radius:6px;">
                    {!! nl2br(e($contactMessage->message)) !!}
                </div>
            </td>
        </tr>
    </table>
</body>
</html>
