-- Le membre a fermé le bandeau qui invite à activer les notifications : on ne le lui redemande plus.
ALTER TABLE users ADD COLUMN IF NOT EXISTS invite_notifs_fermee boolean NOT NULL DEFAULT false;
