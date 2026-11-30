import { demoScenarioTable } from "@/lib/demo-scenarios";

export function ScenarioTable() {
  return (
    <section className="app-card mt-6 p-4 sm:p-6" aria-labelledby="scenario-title">
      <h2 id="scenario-title" className="text-2xl font-black text-[#101828]">
        Cenários de demonstração e resultado esperado
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
        Cada linha é um cenário sintético deste repositório. O resultado esperado é o mesmo que a
        suíte <code className="rounded bg-white/80 px-1 py-0.5 text-xs">npm test</code> verifica na
        transcrição automática. Nada aqui envia WhatsApp nem confirma pedido em sistema real.
      </p>
      <div className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
        {demoScenarioTable.map((scenario) => (
          <article key={scenario.id} className="grid gap-1 py-4 sm:grid-cols-[210px_1fr] sm:gap-6">
            <h3 className="text-base font-black text-[#101828]">{scenario.label}</h3>
            <div>
              <p className="text-sm italic text-slate-600">“{scenario.message}”</p>
              <p className="mt-2 text-sm leading-6 text-slate-700">
                <span className="font-bold text-[#101828]">Esperado: </span>
                {scenario.expected}
              </p>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-4 text-xs leading-5 text-slate-500">
        Fonte: <code className="rounded bg-white/80 px-1 py-0.5">src/lib/__tests__/demo-transcript.test.ts</code>.
        Comando: <code className="rounded bg-white/80 px-1 py-0.5">npm test</code>.
      </p>
    </section>
  );
}
