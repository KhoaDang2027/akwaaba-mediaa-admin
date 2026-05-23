export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100">
      <h1 className="text-5xl font-bold text-red-600">403</h1>
      <p className="mt-2 text-lg text-slate-700">You do not have permission to access this page.</p>
    </div>
  );
}
