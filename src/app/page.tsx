import Link from 'next/link';

export default function Home(){
  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold mb-4">DebtSoft</h1>
      <p className="mb-4">Frontend for Debts + Auth APIs.</p>
      <div className="flex gap-3">
        <Link className="px-3 py-2 rounded bg-blue-600 text-white" href="/debts">Go to Debts</Link>
        <Link className="px-3 py-2 rounded border" href="/login">Login</Link>
      </div>
    </div>
  );
}
