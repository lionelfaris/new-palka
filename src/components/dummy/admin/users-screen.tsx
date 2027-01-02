"use client";

import { useRef, useState } from "react";
import { h1Class, mainButtonClass, textButtonClass } from "../classes";
import { useSession } from "../session";
import { notify } from "../store";
import { useLimits } from "./costs";
import { ROLE_NAME } from "./labels";
import { invite, inviteProblem, isOwnAccount, restore, revoke, setRole, useUsers, type Role, type User } from "./users";

const columns = "@table:grid-cols-[minmax(0,1fr)_10.5rem_13rem_8rem]";
const roleClass = "select-pill rounded-full border-[1.5px] border-edge py-2 pl-4 text-[0.9375rem] font-semibold";

export function UsersScreen() {
  const users = useUsers();
  const allowed = users.filter(({ access }) => access !== "revoked").length;

  return (
    <>
      <h1 className={h1Class}>{allowed} email bisa masuk</h1>
      <p className="mt-2">Email di luar daftar ini ditolak saat masuk.</p>
      <InviteForm />

      <div className="mt-10">
        <div
          aria-hidden
          className={`hidden gap-x-6 border-b-[1.5px] border-midnight pb-2 text-sm font-semibold text-soft @table:grid ${columns}`}
        >
          <span>Email</span>
          <span>Peran</span>
          <span>Riset hari ini</span>
          <span />
        </div>
        <ul>
          {users.map((user) => (
            <UserRow key={user.email} user={user} />
          ))}
        </ul>
      </div>
    </>
  );
}

function InviteForm() {
  const input = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [role, setNewRole] = useState<Role>("user");
  const [problem, setProblem] = useState<string | null>(null);
  const [invited, setInvited] = useState<string | null>(null);

  return (
    <form
      noValidate
      className="mt-7 max-w-[44rem]"
      onSubmit={(event) => {
        event.preventDefault();
        const found = inviteProblem(email);
        setProblem(found);
        setInvited(null);
        input.current?.focus();
        if (found) return;
        invite(email, role);
        setInvited(email.trim().toLowerCase());
        setEmail("");
      }}
    >
      <label htmlFor="email-undangan" className="font-bold text-midnight">
        Undang email baru
      </label>
      <div className="mt-2 flex gap-2 rounded-panel border-[1.5px] border-midnight bg-white p-2 has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-focus has-[input[aria-invalid=true]]:border-danger max-sm:flex-col">
        <input
          ref={input}
          id="email-undangan"
          type="email"
          autoComplete="off"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            // Yang sudah ditandai salah diperiksa lagi sambil diketik, supaya tandanya hilang begitu benar.
            if (problem) setProblem(inviteProblem(event.target.value));
          }}
          aria-invalid={problem !== null}
          aria-describedby={problem ? "undangan-salah" : undefined}
          placeholder="nama@perusahaan.com"
          className="min-w-0 flex-1 rounded-card bg-transparent px-4 py-2.5 text-[1.0625rem] placeholder:text-soft focus-visible:outline-none"
        />
        <select
          aria-label="Peran untuk email baru"
          value={role}
          onChange={(event) => setNewRole(event.target.value as Role)}
          className={roleClass}
        >
          <RoleOptions />
        </select>
        <button type="submit" className={mainButtonClass}>
          Undang
        </button>
      </div>
      <div role="alert">
        {problem && (
          <p id="undangan-salah" className="mt-3 font-semibold text-danger">
            {problem}
          </p>
        )}
      </div>
      <div role="status">
        {invited && (
          <p className="mt-3">
            <strong className="font-bold text-midnight break-words">{invited}</strong> sudah bisa masuk. Kairou tidak
            mengirim email undangan, jadi kabari orangnya sendiri.
          </p>
        )}
      </div>
    </form>
  );
}

const RoleOptions = () =>
  Object.entries(ROLE_NAME).map(([role, name]) => (
    <option key={role} value={role}>
      {name}
    </option>
  ));

function UserRow({ user }: { user: User }) {
  const { email, role, access, seen, runsToday } = user;
  const session = useSession();
  const { perUser } = useLimits();
  const own = isOwnAccount(email, session?.email ?? null);
  const gone = access === "revoked";

  return (
    <li
      className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 border-b border-pasir py-4 ${columns}`}
    >
      <div className="@max-table:col-span-2">
        <h2 className={`text-base font-bold tracking-normal break-words ${gone ? "text-soft line-through" : "text-midnight"}`}>
          {email}
        </h2>
        <p className="text-[0.9375rem]">
          {gone ? "Aksesnya dicabut" : own ? "Akun Anda" : access === "invited" ? "Belum pernah masuk" : `Terakhir masuk ${seen?.toLowerCase()}`}
        </p>
      </div>
      {own || gone ? (
        <p className="text-[0.9375rem] font-semibold @table:pl-4">{ROLE_NAME[role]}</p>
      ) : (
        <select
          aria-label={`Peran ${email}`}
          value={role}
          onChange={(event) => {
            const next = event.target.value as Role;
            if (!session) return;
            setRole(email, next, session.email);
            notify(`${email} sekarang ${ROLE_NAME[next].toLowerCase()}.`);
          }}
          className={`${roleClass} justify-self-start @table:w-full`}
        >
          <RoleOptions />
        </select>
      )}
      <div className="empty:hidden @max-table:col-span-2 @max-table:row-start-3 @table:empty:block">
        {!gone && access !== "invited" && <QuotaDots used={runsToday} limit={perUser} />}
      </div>
      <div className="justify-self-end @max-table:col-start-2 @max-table:row-start-2">
        {!own && (
          <button
            type="button"
            onClick={() => {
              if (!session) return;
              if (gone) restore(email);
              else revoke(email, session.email);
              notify(gone ? `Akses ${email} dipulihkan.` : `Akses ${email} dicabut.`);
            }}
            className={`${textButtonClass} py-1 text-[0.9375rem]`}
          >
            {gone ? "Pulihkan" : "Cabut akses"}
            <span className="sr-only"> {email}</span>
          </button>
        )}
      </div>
    </li>
  );
}

/** Satu titik per riset yang boleh dijalankan hari ini. Yang penuh sudah terpakai. */
function QuotaDots({ used, limit }: { used: number; limit: number }) {
  const spent = used >= limit;
  return (
    <p className="flex items-center gap-2.5 text-[0.9375rem]">
      <span aria-hidden className="flex gap-1.5">
        {Array.from({ length: Math.max(limit, used) }, (_, i) => (
          <span
            key={i}
            className={`size-3 rounded-full ${i < used ? "bg-midnight" : "border-2 border-edge"}`}
          />
        ))}
      </span>
      <span className="@table:sr-only">
        {used} dari {limit} riset
      </span>
      {spent && <span className="font-semibold">Habis</span>}
    </p>
  );
}
