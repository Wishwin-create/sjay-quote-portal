import QuoteForm from "./pages/QuoteForm";

export default function App() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-xl">
        <h1 className="text-3xl font-bold text-slate-900">Request a project quote</h1>
        <p className="mt-2 mb-6 text-slate-600">
          Tell us about your project and we'll get back to you with an estimate.
        </p>
        <QuoteForm />
      </div>
    </main>
  );
}