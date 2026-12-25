import { ChevronDown } from 'lucide-react'
import { asset } from '../../core/media/asset'
import { credits, creditsLogo, creditsTitle } from './creditos.content'

/** Closes the story: the last shot of Capachica dissolves into the credits. */
export function CreditsFooter() {
  return <footer className="credits relative bg-(--color-deep) px-(--page-gutter) pt-[10svh] pb-[8svh] text-center" id="creditos" tabIndex={-1}>
    <div className="credits-veil" aria-hidden="true" />
    <div className="mx-auto max-w-7xl">
      <h2 className="pb-[8svh] uppercase">{creditsTitle}</h2>
      <div className="grid items-start gap-x-8 text-left md:grid-cols-2 md:gap-y-4 xl:grid-cols-4">
        {credits.map((department) => <details className="group border-b border-(--color-line)" name="creditos" key={department.title}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-bold text-(--color-muted) uppercase transition-colors group-open:text-white hover:text-white xl:min-h-20 [&::-webkit-details-marker]:hidden">
            {department.title}
            <ChevronDown className="transition-transform group-open:rotate-180" size={20} aria-hidden="true" />
          </summary>
          <dl className="m-0 flex flex-col gap-6 pt-2 pb-8">
            {department.groups.map((group) => <div key={group.names[0] + group.role}>
              {group.role && <dt className="mb-1 text-sm text-(--color-muted)">{group.role}</dt>}
              {group.names.map((name) => <dd className="m-0 text-lg leading-relaxed" key={name}>{name}</dd>)}
            </div>)}
          </dl>
        </details>)}
      </div>
      <img className="mx-auto mt-[12svh] h-auto w-[min(20rem,70vw)]" src={asset(creditsLogo.image)} alt={creditsLogo.alt} width={creditsLogo.width} height={creditsLogo.height} loading="lazy" />
      <p className="pt-[6svh] text-sm text-(--color-muted) uppercase">© {new Date().getFullYear()} · Lago Titicaca</p>
    </div>
  </footer>
}
