<?php
if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $capcha = isset($_POST["capcha"]) ? trim($_POST["capcha"]) : "";
    if ($capcha !== "4m49") {
        http_response_code(400);
        echo "Неверный код с картинки. Вернитесь и введите 4m49.";
        exit;
    }

    $name    = isset($_POST["name"])    ? trim($_POST["name"])    : "";
    $phone   = isset($_POST["phone"])   ? trim($_POST["phone"])   : "";
    $message = isset($_POST["message"]) ? trim($_POST["message"]) : "";

    if ($name === "" || $phone === "") {
        http_response_code(400);
        echo "Заполните имя и телефон.";
        exit;
    }

    $to      = "maxshamin338@gmail.com";
    $subject = "Обратная связь от " . $name;

    $email_message  = "Имя: $name\n";
    $email_message .= "Телефон: $phone\n";
    $email_message .= "Заказ:\n$message\n";

    $headers  = "From: no-reply@" . ($_SERVER['HTTP_HOST'] ?? 'localhost') . "\r\n";
    $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

    if (mail($to, $subject, $email_message, $headers)) {
        echo "Спасибо! Ваша заявка отправлена.";
    } else {
        http_response_code(500);
        echo "Не удалось отправить письмо. Попробуйте позже.";
    }
}
?>