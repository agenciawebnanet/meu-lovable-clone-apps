import { useEffect, useState, type FormEvent } from 'react';
import { supabase, isSupabaseConfigured } from './lib/supabase';

type Todo = { id: string; title: string; done: boolean };
type SessionUser = { id: string; email?: string } | null;

export default function App() {
  const [user, setUser] = useState<SessionUser>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(function (result) {
      if (!active) return;
      setUser(result.data.session?.user ?? null);
      setLoading(false);
    });
    var subscription = supabase.auth.onAuthStateChange(function (_event, session) {
      setUser(session?.user ?? null);
    }).data.subscription;
    return function () {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setTodos([]);
      return;
    }
    supabase
      .from('todos')
      .select('id, title, done')
      .order('created_at', { ascending: false })
      .then(function (result) {
        if (result.error) setMessage(result.error.message);
        else setTodos((result.data ?? []) as Todo[]);
      });
  }, [user]);

  async function signIn(event: FormEvent, mode: 'up' | 'in') {
    event.preventDefault();
    setMessage('');
    var result = mode === 'up'
      ? await supabase.auth.signUp({ email: email, password: password })
      : await supabase.auth.signInWithPassword({ email: email, password: password });
    if (result.error) setMessage(result.error.message);
    else if (mode === 'up') setMessage('Cadastro realizado. Verifique seu email se a confirmacao estiver ativa.');
  }

  async function addTodo(event: FormEvent) {
    event.preventDefault();
    if (!user || !title.trim()) return;
    setMessage('');
    var result = await supabase
      .from('todos')
      .insert({ title: title.trim(), user_id: user.id })
      .select('id, title, done')
      .single();
    if (result.error) setMessage(result.error.message);
    else {
      setTodos([result.data as Todo].concat(todos));
      setTitle('');
    }
  }

  async function toggleTodo(todo: Todo) {
    var result = await supabase
      .from('todos')
      .update({ done: !todo.done })
      .eq('id', todo.id)
      .select('id, title, done')
      .single();
    if (result.error) setMessage(result.error.message);
    else setTodos(todos.map(function (t) { return t.id === todo.id ? (result.data as Todo) : t; }));
  }

  async function removeTodo(id: string) {
    var result = await supabase.from('todos').delete().eq('id', id);
    if (result.error) setMessage(result.error.message);
    else setTodos(todos.filter(function (t) { return t.id !== id; }));
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12 text-slate-800">
      <div className="mx-auto max-w-2xl">
        <header className="bg-emerald-50 mb-8 rounded-3xl p-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-700">App gerado por IA</p>
          <h1 className="mt-2 text-4xl font-bold">Teste do Pipeline</h1>
          <p className="mt-3 text-slate-600">Validacao do fluxo de geracao sem LLM.</p>
          <ul className="mt-5 flex flex-wrap gap-2">
      <li className="bg-emerald-100 text-emerald-700 rounded-full px-3 py-1 text-xs font-medium">Branch no GitHub</li>
      <li className="bg-emerald-100 text-emerald-700 rounded-full px-3 py-1 text-xs font-medium">Preview na Vercel</li>
          </ul>
        </header>

        {!isSupabaseConfigured && (
          <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
            Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY nas variaveis de ambiente do projeto.
          </div>
        )}

        {message && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{message}</div>
        )}

        {loading ? (
          <p className="text-slate-500">Carregando...</p>
        ) : !user ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold">Entre para continuar</h2>
            <form onSubmit={function (e) { void signIn(e, 'in'); }} className="flex flex-col gap-3">
              <input className="rounded-lg border border-slate-300 px-3 py-2" type="email" required placeholder="voce@email.com" value={email} onChange={function (e) { setEmail(e.target.value); }} />
              <input className="rounded-lg border border-slate-300 px-3 py-2" type="password" required placeholder="Senha" value={password} onChange={function (e) { setPassword(e.target.value); }} />
              <div className="flex gap-3">
                <button className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 font-semibold text-white" type="submit">Entrar</button>
                <button className="rounded-lg border border-slate-300 px-4 py-2 font-semibold" type="button" onClick={function (e) { void signIn(e as unknown as FormEvent, 'up'); }}>Criar conta</button>
              </div>
            </form>
          </section>
        ) : (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-slate-500">Logado como <strong>{user.email}</strong></p>
              <button className="text-sm text-slate-500 underline" onClick={function () { void supabase.auth.signOut(); }}>Sair</button>
            </div>
            <form onSubmit={function (e) { void addTodo(e); }} className="mb-5 flex gap-2">
              <input className="flex-1 rounded-lg border border-slate-300 px-3 py-2" placeholder="Nova tarefa" value={title} onChange={function (e) { setTitle(e.target.value); }} />
              <button className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 font-semibold text-white" type="submit">Adicionar</button>
            </form>
            <ul className="space-y-2">
              {todos.map(function (todo) {
                return (
                  <li key={todo.id} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
                    <input type="checkbox" checked={todo.done} onChange={function () { void toggleTodo(todo); }} />
                    <span className={'flex-1 ' + (todo.done ? 'text-slate-400 line-through' : '')}>{todo.title}</span>
                    <button className="text-sm text-rose-600" onClick={function () { void removeTodo(todo.id); }}>Excluir</button>
                  </li>
                );
              })}
              {todos.length === 0 && <li className="py-6 text-center text-slate-400">Nenhuma tarefa ainda.</li>}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
