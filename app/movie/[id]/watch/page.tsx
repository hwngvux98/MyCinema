import { detailMetadata, type DetailProps } from '@/components/DetailPage'
import { WatchPage } from '@/components/WatchPage'

export const generateMetadata = (props: DetailProps) => detailMetadata('movie', props)

export default function Page(props: DetailProps) {
  return <WatchPage kind='movie' {...props} />
}
