<?php
/* SAGRADA contact handler — Hostinger PHP mail().
   Receives contact.html POST, emails IX, sends the visitor an acknowledgment,
   then redirects back to /contact?sent=1.
   Path tag: topic field = general | one-to-one | sage | held               */

$OWNER_EMAIL = "hello@sagradaintegration.com"; // OWNER APPROVAL REQUIRED — confirm this mailbox exists (old legal pages used sagradaintegration@gmail.com)
$FROM_DOMAIN_EMAIL = "no-reply@sagradaintegration.com"; // must be a mailbox/alias on your Hostinger domain for deliverability

if ($_SERVER["REQUEST_METHOD"] !== "POST") { header("Location: /contact"); exit; }

// Honeypot
if (!empty($_POST["company"])) { header("Location: /contact?sent=1"); exit; }

$name    = trim(strip_tags($_POST["name"] ?? ""));
$email   = trim($_POST["email"] ?? "");
$topic   = in_array($_POST["topic"] ?? "", ["general","one-to-one","sage","held"]) ? $_POST["topic"] : "general";
$message = trim(strip_tags($_POST["message"] ?? ""));

if (!$name || !$message || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
  header("Location: /contact?error=1"); exit;
}
// Header-injection guard
foreach ([$name, $email] as $v) { if (preg_match('/[\r\n]/', $v)) { exit; } }

$headers  = "From: SAGRADA Website <{$FROM_DOMAIN_EMAIL}>\r\n";
$headers .= "Reply-To: {$name} <{$email}>\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

$body = "Path/topic: {$topic}\nName: {$name}\nEmail: {$email}\n\n{$message}\n";
mail($OWNER_EMAIL, "[Site contact · {$topic}] {$name}", $body, $headers);

// Acknowledgment to the visitor (Path C, touch 0 — copy approved in REBUILD-SPEC.md)
$ackHeaders  = "From: IX — SAGRADA Integration <{$FROM_DOMAIN_EMAIL}>\r\n";
$ackHeaders .= "Reply-To: {$OWNER_EMAIL}\r\n";
$ackHeaders .= "Content-Type: text/plain; charset=UTF-8\r\n";
$ack = "Your message is in.\n\nI read these myself and reply within two business days. If it's time-sensitive, reply to this email and say so — I'll prioritize it.\n\n— IX\nSAGRADA Integration\nsagradaintegration.com";
mail($email, "Received — SAGRADA Integration", $ack, $ackHeaders);

header("Location: /contact?sent=1");
exit;
