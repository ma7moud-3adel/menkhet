import { Hem } from "./hem";

/** Opening band of every inner page. `children` sit under the intro, inside the band. */
export function PageTitle({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <div className="sunlit">
      <div className="shell pt-10 pb-4 lg:pt-16 lg:pb-6">
        <h1 className="text-5xl lg:text-6xl">{title}</h1>
        {intro && <p className="mt-3 max-w-2xl text-lg">{intro}</p>}
        {children}
      </div>
      <Hem fill="fill-paper" />
    </div>
  );
}
