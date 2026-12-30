import type { SupabaseClient } from '@supabase/supabase-js';
import { useState, type CSSProperties, type FormEvent } from 'react';
import { BackdropProvider, useBackdrop } from '../components/Backdrop';
import { Card } from '../components/Card';
import { photos } from '../data/photos';

const problems = {
  noEmail: 'Type your email first.',
  noCode: 'Type the code from the email.',
  notFamily: "That email isn't on the family list. Ask whoever set up the app to add it.",
  wrongCode: "That code didn't work. Check it, or ask for a new one.",
  tooMany: 'Too many tries. Wait a minute, then try again.',
  offline: "Couldn't connect. Check your internet and try again.",
};

/** Signs in with a code sent by email. No password needed. */
export function SignIn({ client }: { client: SupabaseClient }) {
  return (
    <div className="app sign-in" style={{ '--accent': '#0b6e70' } as CSSProperties}>
      <BackdropProvider><SignInForm client={client} /></BackdropProvider>
    </div>
  );
}

function SignInForm({ client }: { client: SupabaseClient }) {
  useBackdrop(photos.sunrise);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);

  /** Runs one step, and turns any failure into a plain message. */
  async function attempt(step: () => Promise<string>) {
    setBusy(true);
    setProblem('');
    setProblem(await step().catch(() => problems.offline));
    setBusy(false);
  }

  function sendCode(event: FormEvent) {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    if (!address) return setProblem(problems.noEmail);
    void attempt(async () => {
      const { error } = await client.auth.signInWithOtp({ email: address });
      if (!error) { setSentTo(address); setCode(''); return ''; }
      if (error.message.includes('not_on_family_list')) return problems.notFamily;
      if (error.status === 429) return problems.tooMany;
      return error.status ? error.message : problems.offline;
    });
  }

  function useCode(event: FormEvent) {
    event.preventDefault();
    const token = code.replace(/\D/g, '');
    if (!token) return setProblem(problems.noCode);
    void attempt(async () => {
      const { error } = await client.auth.verifyOtp({ email: sentTo, token, type: 'email' });
      if (error) return error.status === 429 ? problems.tooMany : error.status ? problems.wrongCode : problems.offline;
      const { data: isMember, error: checkFailed } = await client.rpc('is_member');
      if (checkFailed || isMember) return '';
      await client.auth.signOut();
      setSentTo('');
      return problems.notFamily;
    });
  }

  return (
    <main className="screen">
      <header className="head"><h1 className="title">Tanzania</h1></header>
      <div className="scroll">
        <Card title={sentTo ? 'Check your email' : 'Sign in to our trip'}>
          <form className="form" onSubmit={sentTo ? useCode : sendCode} noValidate>
            <p>{sentTo ? `We sent a code to ${sentTo}.` : "We'll email you a code. You only do this once on each phone."}</p>
            {sentTo ? (
              <label className="form-label" key="code">
                Code
                <input className="field" inputMode="numeric" autoComplete="one-time-code" autoFocus value={code} onChange={(event) => setCode(event.target.value)} />
              </label>
            ) : (
              <label className="form-label" key="email">
                Email
                <input className="field" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
              </label>
            )}
            {problem && <p role="alert" className="error">{problem}</p>}
            <button className="btn primary" disabled={busy}>{sentTo ? 'Sign in' : 'Email me a code'}</button>
            {sentTo && <button type="button" className="btn quiet" onClick={() => { setSentTo(''); setProblem(''); }}>Use another email or get a new code</button>}
          </form>
        </Card>
      </div>
    </main>
  );
}
