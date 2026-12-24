import { detailMetadata, type DetailProps } from '@/components/DetailPage'
import { WatchPage } from '@/components/WatchPage'

export const generateMetadata = (props: DetailProps) => detailMetadata('tv', props)

export default function Page(props: DetailProps) {
  return <WatchPage kind='tv' {...props} />
}
