/** Đổi màu cả trang. Thẻ style nằm sẵn trong HTML nên không nháy màu lúc tải. */
export const Theme = ({ color }: { color: string }) => <style>{`:root{--h:${color}}`}</style>
