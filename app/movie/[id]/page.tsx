import { DetailPage, detailMetadata, type DetailProps } from '@/components/DetailPage'

export const generateMetadata = (props: DetailProps) => detailMetadata('movie', props)

export default function Page(props: DetailProps) {
  return <DetailPage kind='movie' {...props} />
}
