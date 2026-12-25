import { DetailPage, detailMetadata, type DetailProps } from '@/components/DetailPage'

export const generateMetadata = (props: DetailProps) => detailMetadata('tv', props)

export default function Page(props: DetailProps) {
  return <DetailPage kind='tv' {...props} />
}
