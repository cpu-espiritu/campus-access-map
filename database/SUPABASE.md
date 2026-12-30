## Database setup

AccessMap needs its own Supabase project. No shared credentials are included.

1. Create a new Supabase project.
2. In the SQL editor, run `database/schema.sql`, then `database/seed.sql`.
   The schema also turns on realtime for reports, features and notifications.
3. Copy the project URL and the anon (public) key into `.env`. Use
   `.env.example` as the template. Never use the service role key in this app.
4. Under Authentication, set the minimum password length to at least 8. For a
   public demo, also turn off "Confirm email", because the sign-up page asks for
   made-up addresses.
5. Run Security Advisor. It is expected to warn that `is_moderator` and
   `my_pending_reports` are `security definer` functions: the policies need them,
   and they only reveal facts about the signed-in user.

The schema grants the API roles only what the app uses. A new table, or a new
column that the app writes to, needs its own `grant` as well as a policy.

## Making a moderator

Sign up in the app, then run this in the SQL editor with that account's email:

```sql
update public.user_roles set role = 'moderator'
where user_id = (select id from auth.users where email = 'you@example.com');
```

Moderators can edit the map and read every user's preferences, so don't publish
a moderator login for a public demo.
