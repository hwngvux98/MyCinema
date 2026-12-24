export function Poster({ title, src, eager }: { title: string; src: string | null; eager?: boolean }) {
  return src ? <img src={src} alt='' loading={eager ? 'eager' : 'lazy'} decoding='async' /> : <span className='blank' aria-hidden='true'>{title}</span>
}
