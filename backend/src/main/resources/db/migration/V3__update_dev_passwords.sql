UPDATE app_user
SET password_hash = '{noop}dev-password'
WHERE email IN ('amanda@helpdesk.local', 'lucas@helpdesk.local', 'marina@helpdesk.local');
