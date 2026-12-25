/* Tên phim là tên giả để dựng giao diện. h = màu lấy từ khung hình, p = điểm giữ khi cắt dọc */
const F=[
['s340','Thành phố hoàng hôn','Phiêu lưu',2024,112,'#7a2f3d',72,'Một cô gái trèo lên mái nhà cao nhất thành phố để tìm con rồng đã bay mất.'],
['t218','Vòm ánh sáng','Viễn tưởng',2025,128,'#4a5a8c',42,'Người gác kho phát hiện mái vòm bỏ hoang vẫn đang phát tín hiệu về một thành phố khác.'],
['s30','Dấu chân trên tuyết','Chính kịch',2023,97,'#5b7079',40,'Ba ngày băng qua đèo tuyết, chỉ có một hàng dấu chân đi trước dẫn đường.'],
['t386','Cánh tay thép','Hành động',2025,104,'#4c6a45',40,'Cuộc hẹn cũ trên cầu trở thành cuộc đối đầu đầu tiên giữa người và máy.'],
['s718','Mùa hoa chuông','Lãng mạn',2022,89,'#8a6a4a',34,'Cô quay về thung lũng đúng mùa hoa nở, mười năm sau lời hứa.'],
['t98','Đảo bay','Viễn tưởng',2024,121,'#35566b',50,'Qua ống ngắm, lính gác nhìn thấy một hòn đảo lơ lửng trên thành phố.'],
['s536','Dưới lòng hang','Kinh dị',2023,94,'#26434a',42,'Ánh sáng duy nhất trong hang đến từ thứ đang thở ở phía sau.'],
['t566','Căn phòng cuối phố','Tội phạm',2021,108,'#7a4a22',44,'Một ông trùm về hưu, một cô học việc và món nợ chưa ai chịu trả.'],
['b3','Chú chim ồn ào','Gia đình',2022,81,'#5a5fa8',46,'Cả khu rừng mất ngủ vì một chú chim nhất định phải hát buổi sáng.'],
['s130','Lửa trong lều','Chính kịch',2020,102,'#6b2f1c',50,'Hai người lạ trú bão cùng một đêm và kể cho nhau nghe điều chưa từng kể.'],
['t26','Cây cầu số 9','Lãng mạn',2021,95,'#5d7a3c',66,'Họ chia tay ở giữa cầu, rồi tình cờ gặp lại đúng chỗ đó mỗi năm một lần.'],
['s326','Người nuôi rồng','Phiêu lưu',2025,116,'#a0522d',60,'Nuôi một con rồng thì dễ. Dạy nó đừng quay về mới khó.'],
['t434','Lính gác tầng thượng','Hành động',2022,99,'#5a5f73',32,'Ca trực cuối cùng, một mình, trước khi trời sáng.'],
['b1','Đồi xanh','Gia đình',2020,78,'#5f8a4a',76,'Một ngày rất dài của những con vật rất nhỏ.'],
['s690','Bên vách đá','Chính kịch',2024,106,'#9a6a62',72,'Sau trận chiến, cô ngồi lại đủ lâu để hiểu mình đã mất gì.'],
['t290','Ông trùm mắt đỏ','Tội phạm',2023,117,'#7a2a1c',48,'Hắn nhìn thấy mọi thứ, trừ người đứng ngay sau lưng.']
].map(a=>({id:a[0],t:a[1],g:a[2],y:a[3],m:a[4],h:a[5],p:a[6],s:a[7],src:`img/${a[0]}.jpg`}));
const by=Object.fromEntries(F.map(f=>[f.id,f]));
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const dur=m=>m<60?m+' phút':Math.floor(m/60)+' giờ '+(m%60?m%60+' phút':'');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* phim bộ: tên tập theo mùa */
const EP={t98:[['Tín hiệu đầu tiên','Ống ngắm','Vùng cấm bay','Mưa kim loại','Người trên đảo','Hạ cánh'],['Bóng của đảo','Gió ngược','Trọng lực','Chìa khóa','Thả neo']],t290:[['Con mắt thứ ba','Món nợ cũ','Bàn tiệc','Người đưa tin','Kẻ đứng sau lưng']],b3:[['Buổi sáng đầu tiên','Cuộc thi hót','Hàng xóm mới','Ngày mất giọng','Cây sồi già','Bản hòa ca']],s326:[['Quả trứng','Đôi cánh','Mái nhà','Mùa gió','Chuyến bay cuối'],['Trở về','Dấu vết','Bầy đàn','Lời hứa']]};
F.forEach(f=>{f.ep=EP[f.id]});
const len=f=>f.ep?(f.ep.length>1?f.ep.length+' mùa':f.ep[0].length+' tập'):dur(f.m).trim();
