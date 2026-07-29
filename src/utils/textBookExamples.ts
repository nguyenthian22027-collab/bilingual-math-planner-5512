export interface TextBookExample {
  title: string;
  grade: string;
  description: string;
  content: string;
}

export const TEXTBOOK_EXAMPLES: TextBookExample[] = [
  {
    title: "Vectơ Trong Mặt Phẳng (Lớp 10)",
    grade: "Lớp 10",
    description: "Định nghĩa vectơ, độ dài vectơ, hai vectơ cùng phương, hai vectơ bằng nhau, vectơ-không.",
    content: `CHƯƠNG IV: VECTƠ
BÀI 1: CÁC ĐỊNH NGHĨA VỀ VECTƠ

1. Định nghĩa vectơ:
Vectơ là một đoạn thẳng có hướng. Nghĩa là, trong hai đầu mút của đoạn thẳng, đã chỉ rõ điểm đầu (gốc) và điểm cuối (ngọn).
- Vectơ có điểm đầu A và điểm cuối B được ký hiệu là vectơ AB (có mũi tên từ A đến B).
- Khi không cần chỉ rõ điểm đầu và điểm cuối, vectơ còn được ký hiệu là: vectơ a, vectơ b, vectơ u, vectơ v,...

2. Các khái niệm liên quan:
- Đường thẳng đi qua điểm đầu và điểm cuối của một vectơ được gọi là giá của vectơ đó.
- Hai vectơ cùng phương: Hai vectơ được gọi là cùng phương nếu giá của chúng song song hoặc trùng nhau.
- Hai vectơ cùng hướng hoặc ngược hướng: Nếu hai vectơ cùng phương thì chúng chỉ có thể cùng hướng hoặc ngược hướng.
- Độ dài của vectơ: Độ dài của vectơ AB là khoảng cách giữa điểm đầu A và điểm cuối B. Kí hiệu là |AB|. Độ dài của vectơ là một số không âm.

3. Hai vectơ bằng nhau:
Hai vectơ a và b được gọi là bằng nhau nếu chúng cùng hướng và có cùng độ dài.
Ký hiệu: vectơ a = vectơ b.
Như vậy, hai vectơ bằng nhau khi và chỉ khi:
  a) Chúng cùng phương và cùng hướng.
  b) Độ dài của chúng bằng nhau.

4. Vectơ-không:
Vectơ-không là vectơ có điểm đầu và điểm cuối trùng nhau. Kí hiệu là vectơ 0.
- Vectơ-không có độ dài bằng 0.
- Quy ước: Vectơ-không cùng phương, cùng hướng với mọi vectơ.

Ví dụ: Cho hình bình hành ABCD tâm O.
- Trình bày tất cả các vectơ bằng vectơ AB: Ký hiệu AB = DC.
- Các vectơ cùng phương với AB: AB, BA, CD, DC.
- Các vectơ ngược hướng với AB: BA, CD.

BÀI TẬP CỦNG CỐ:
Bài 1: Cho tam giác đều ABC cạnh a. Tính độ dài của vectơ AB, vectơ BC. Các vectơ AB và BC có bằng nhau không? Vì sao?
Bài 2: Cho lục giác đều ABCDEF tâm O. Hãy liệt kê:
  a) Các vectơ cùng hướng với vectơ AB.
  b) Các vectơ bằng vectơ CD.
Bài 3: Chứng minh rằng nếu hai vectơ bằng nhau và có chung điểm đầu thì điểm cuối của chúng trùng nhau.`
  },
  {
    title: "Giá Trị Lượng Giác Của Góc Lượng Giác (Lớp 11)",
    grade: "Lớp 11",
    description: "Khái niệm góc lượng giác, đường tròn lượng giác, các giá trị lượng giác cơ bản và công thức liên quan.",
    content: `CHƯƠNG I: HÀM SỐ LƯỢNG GIÁC VÀ PHƯƠNG TRÌNH LƯỢNG GIÁC
BÀI 1: GÓC LƯỢNG GIÁC. GIÁ TRỊ LƯỢNG GIÁC CỦA GÓC LƯỢNG GIÁC

1. Khái niệm góc lượng giác:
Trên mặt phẳng, quay một tia Om xung quanh gốc O từ vị trí tia Ou đến vị trí tia Ov theo một chiều nhất định (chiều dương là ngược chiều kim đồng hồ, chiều âm là cùng chiều kim đồng hồ) thì tạo ra một góc lượng giác. Ký hiệu là (Ou, Ov).

2. Đường tròn lượng giác:
Đường tròn lượng giác là đường tròn đơn vị (bán kính R = 1) tâm O trong mặt phẳng tọa độ Oxy, có điểm gốc là A(1; 0).

3. Các giá trị lượng giác của góc lượng giác alpha:
Giả sử M(x; y) là điểm biểu diễn góc lượng giác alpha trên đường tròn lượng giác. Khi đó:
- sin(alpha) = y (tung độ của M)
- cos(alpha) = x (hoành độ của M)
- tan(alpha) = y/x = sin(alpha)/cos(alpha) (với x khác 0, hay alpha khác pi/2 + k.pi)
- cot(alpha) = x/y = cos(alpha)/sin(alpha) (với y khác 0, hay alpha khác k.pi)

4. Các hệ thức lượng giác cơ bản:
- sin^2(alpha) + cos^2(alpha) = 1
- 1 + tan^2(alpha) = 1/cos^2(alpha) (với cos(alpha) khác 0)
- 1 + cot^2(alpha) = 1/sin^2(alpha) (với sin(alpha) khác 0)
- tan(alpha).cot(alpha) = 1 (với sin(alpha).cos(alpha) khác 0)

Ví dụ: Cho sin(alpha) = 3/5 với góc alpha nằm trong khoảng (0 ; pi/2). Tính cos(alpha) và tan(alpha).
Giải:
Vì 0 < alpha < pi/2 nên cos(alpha) > 0.
Ta có: sin^2(alpha) + cos^2(alpha) = 1 <=> (3/5)^2 + cos^2(alpha) = 1 <=> cos^2(alpha) = 16/25.
Do cos(alpha) > 0 nên cos(alpha) = 4/5.
Hơn nữa, tan(alpha) = sin(alpha)/cos(alpha) = (3/5) / (4/5) = 3/4.

BÀI TẬP THỰC HÀNH:
Bài 1: Tính các giá trị lượng giác còn lại của góc alpha biết cos(alpha) = -5/13 và pi/2 < alpha < pi.
Bài 2: Rút gọn biểu thức sau: P = (1 - sin^2(alpha)).tan^2(alpha) + (1 - cos^2(alpha)).
Bài 3: Cho tan(alpha) = 2. Tính giá trị của biểu thức A = (sin(alpha) + 3cos(alpha)) / (2sin(alpha) - cos(alpha)).`
  },
  {
    title: "Nguyên Hàm và Tính Chất Cơ Bản (Lớp 12)",
    grade: "Lớp 12",
    description: "Định nghĩa nguyên hàm, họ nguyên hàm, tính chất và bảng nguyên hàm các hàm số sơ cấp thường gặp.",
    content: `CHƯƠNG III: NGUYÊN HÀM - TÍCH PHÂN VÀ ỨNG DỤNG
BÀI 1: NGUYÊN HÀM

1. Định nghĩa nguyên hàm:
Cho hàm số f(x) xác định trên tập K. Hàm số F(x) được gọi là nguyên hàm của f(x) trên K nếu F'(x) = f(x) với mọi x thuộc K.
Ký hiệu: ∫ f(x) dx = F(x) + C, trong đó C là hằng số tùy ý.

Ví dụ: Hàm số F(x) = x^3 là một nguyên hàm của f(x) = 3x^2 trên R vì (x^3)' = 3x^2.
Họ nguyên hàm của 3x^2 dx là x^3 + C.

2. Tính chất cơ bản của nguyên hàm:
- Tính chất 1: ∫ f'(x) dx = f(x) + C.
- Tính chất 2: ∫ k.f(x) dx = k.∫ f(x) dx (với k là hằng số khác 0).
- Tính chất 3: ∫ [f(x) ± g(x)] dx = ∫ f(x) dx ± ∫ g(x) dx.

3. Bảng nguyên hàm của một số hàm số sơ cấp thường gặp:
- ∫ 0 dx = C
- ∫ 1 dx = x + C
- ∫ x^alpha dx = (x^(alpha + 1)) / (alpha + 1) + C (với alpha khác -1)
- ∫ (1/x) dx = ln|x| + C
- ∫ e^x dx = e^x + C
- ∫ a^x dx = (a^x) / ln(a) + C (với a > 0, a khác 1)
- ∫ cos(x) dx = sin(x) + C
- ∫ sin(x) dx = -cos(x) + C

Ví dụ: Tìm họ nguyên hàm của f(x) = 2x + 3sin(x).
Giải:
∫ f(x) dx = ∫ (2x + 3sin(x)) dx = 2.∫ x dx + 3.∫ sin(x) dx
= 2.((x^2)/2) + 3.(-cos(x)) + C
= x^2 - 3cos(x) + C.

BÀI TẬP VẬN DỤNG:
Bài 1: Tìm họ nguyên hàm F(x) của hàm số f(x) = 3x^2 - 4x + 5 thỏa mãn F(1) = 4.
Bài 2: Tính các nguyên hàm sau:
  a) ∫ (3e^x - 2/x) dx
  b) ∫ (2sin(x) + 4x^3) dx
Bài 3: Tìm nguyên hàm F(x) của f(x) = cos(x) biết rằng F(pi/2) = 2.`
  }
];
