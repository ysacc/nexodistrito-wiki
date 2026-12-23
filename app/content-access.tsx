export function ContentAccess({href,action,external=false}: {href:string;action:string;external?:boolean}) {
  return <a className="chapter-cta" href={href} target={external ? "_blank" : undefined}
    rel={external ? "noopener noreferrer nofollow" : undefined}>
    {action} <span aria-hidden="true">{external ? "↗" : "→"}</span>
  </a>;
}
