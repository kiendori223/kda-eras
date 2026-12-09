# K/DA — Ba giai đoạn

Interactive e-magazine bằng tiếng Việt về POP/STARS 2018, ALL OUT 2020 và FIRESTARTER 2026.

Website tĩnh, dùng HTML/CSS/JavaScript, chạy trên GitHub Pages. Mở index.html hoặc phục vụ thư mục bằng một static HTTP server. Không cần backend, API key hoặc bước build.

## Trải nghiệm

- Chọn một trong ba giai đoạn, hover mở chữ trên poster.
- Cuộn ngang trên máy tính, cuộn dọc trên điện thoại.
- Màn giới thiệu nhân vật có idle, kỹ năng mở cảnh đọc và màn vẫy tay kết bài.
- Tên ca khúc có nền trong suốt; màn kết chỉ có THE END.

## Tài sản và ghi nhận

Đây là dự án fan/editorial độc lập, không phải website chính thức của Riot Games. Nhân vật K/DA, tạo hình, artwork và tài sản trò chơi thuộc Riot Games. Nhận diện chiến dịch 2026 tham khảo Studio Moross: https://www.studiomoross.com/work/kda-2026-reskin .

Chữ tên bài hát là bản xử lý nền trong suốt theo ấn phẩm chính thức, không phải file wordmark nguyên bản. Poster, một số motif và con trỏ được xử lý riêng cho dự án. Animation và ảnh toàn thân được render từ model, với VFX chuyển cảnh biên tập cho website.

KDA Regular: Bryan Torres / Brylark, CC BY-SA 4.0. Barlow Condensed: Jeremy Tribby, SIL Open Font License. Giấy phép font nằm trong assets/fonts/.

Không cấp lại quyền sử dụng các tài sản bên thứ ba trong kho này.

## Đóng gói triển khai

Các thư mục assets/ và chapters/ được lưu nguyên vẹn trong assets-part-*.zip để tải qua giao diện GitHub. Workflow giải nén vào _site cùng mã HTML/CSS/JS rồi xuất bản lên GitHub Pages. Các ZIP không làm đổi nội dung, chất lượng ảnh hay animation. Khi sửa tài sản, cập nhật gói tương ứng; không xuất bản thư mục làm việc hoặc file bí mật.

Typography 2026-12-02: Be Vietnam Pro (300, 400) and Chakra Petch (600), SIL Open Font License, Google Fonts official repository. Local font files and licenses: assets/fonts/. These editorial heading treatments are original to this project, not official K/DA wordmarks.

Reading typography 2026-12-09: Barlow Regular/Medium and Barlow Semi Condensed Medium, Jeremy Tribby, SIL Open Font License. Downloaded from the official Google Fonts repository (ofl/barlow and ofl/barlowsemicondensed). Files and license are included in assets/fonts/.

Editorial update 2026-12-09: 17 original vector title compositions, made from outlined Barlow, Chakra Petch and Cormorant Garamond type; editable Illustrator master retained locally. Cormorant Garamond by Christian Thalmann, SIL Open Font License (assets/fonts/CormorantGaramond-OFL.txt). These compositions are editorial artwork for this project, not official K/DA logos.
Worlds 2018 broadcast image: Riot Games, Engineering Esports: The Tech That Powers Worlds, https://www.riotgames.com/en/news/engineering-esports-tech-powers-worlds .
Reading scenes use looped character idle animation. Eight 2018/2026 clips were re-rendered at 1024 x 1024 from the existing models, with uniform aspect-preserving display. Character intros and screen-cut transitions remain in place.
