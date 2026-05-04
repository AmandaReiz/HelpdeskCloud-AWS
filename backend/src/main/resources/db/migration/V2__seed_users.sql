INSERT INTO app_user (name, email, password_hash, role)
VALUES
    ('Amanda Reiz', 'amanda@helpdesk.local', 'dev-password', 'ADMIN'),
    ('Lucas Tech', 'lucas@helpdesk.local', 'dev-password', 'TECH'),
    ('Marina User', 'marina@helpdesk.local', 'dev-password', 'USER')
ON CONFLICT (email) DO NOTHING;
