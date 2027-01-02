import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import {PGlite} from '@electric-sql/pglite';

const alice = '41e3d88c-02f8-4b97-92d3-b9c055e8aaf7';
const bob = '18b20db9-27ea-4c31-b83e-427d341061a6';

test('saved records stay owner-only even after a member becomes an app admin',async () => {
  const db = await PGlite.create();
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable
        as $$ select nullif(current_setting('test.user_id',true),'')::uuid $$;
      create function auth.jwt() returns jsonb language sql stable
        as $$ select coalesce(nullif(current_setting('test.jwt',true),''),'{}')::jsonb $$;
      grant usage on schema auth to anon, authenticated;
    `);
    await db.query('insert into auth.users(id) values ($1),($2)',[alice,bob]);
    const migration = await readFile(new URL('../supabase/migrations/202612290001_taxhub_access.sql',import.meta.url),'utf8');
    await db.exec(migration);
    const as = async (role, id, claims = {}) => {
      await db.exec('reset role');
      await db.query("select set_config('test.user_id',$1,false),set_config('test.jwt',$2,false)",[id,JSON.stringify(claims)]);
      await db.exec('set role '+role);
    };
    const records = () => db.query('select owner_id,records,version from public.taxhub_saved_records');
    const insert = (owner,code) => db.query('insert into public.taxhub_saved_records values ($1,\'favorites\',$2,1)',[owner,{'taxhub-favorites':[code]}]);
    const setAdmin = (id,enabled) => db.query('select public.taxhub_set_admin($1,$2)',[id,enabled]);
    const isAdmin = async () => (await db.query('select public.taxhub_is_admin() as allowed')).rows[0].allowed;

    await as('anon','');
    await assert.rejects(records,/permission denied/i);
    await assert.rejects(() => setAdmin(bob,true),/permission denied/i);
    await as('authenticated',alice);
    await insert(alice,'GB');
    await assert.rejects(() => insert(bob,'US'),/row-level security/i);
    await assert.rejects(() => setAdmin(bob,true),/Administrator access is required/i);
    await as('authenticated',bob);
    assert.deepEqual((await records()).rows,[]);
    await insert(bob,'IN');
    assert.equal((await db.query("update public.taxhub_saved_records set version = 2 where owner_id = $1 returning version",[alice])).rows.length,0);
    await as('authenticated',alice,{is_anonymous:true});
    assert.deepEqual((await records()).rows,[]);
    await assert.rejects(() => db.query("insert into public.taxhub_saved_records values ($1,'quotes','{}',1)",[alice]),/row-level security/i);

    await db.exec('reset role');
    await db.query('insert into taxhub_private.admins(user_id) values ($1)',[alice]);
    await as('authenticated',alice);
    assert.equal(await isAdmin(),true);
    await setAdmin(bob,true);
    await assert.rejects(() => setAdmin(alice,false),/another member/i);
    await as('authenticated',bob);
    assert.equal(await isAdmin(),true);
    assert.deepEqual((await records()).rows,[{owner_id:bob,records:{'taxhub-favorites':['IN']},version:1}]);
    await setAdmin(alice,false);
    await as('authenticated',alice);
    assert.equal(await isAdmin(),false);
    assert.deepEqual((await records()).rows,[{owner_id:alice,records:{'taxhub-favorites':['GB']},version:1}]);
  } finally {
    await db.close();
  }
});
