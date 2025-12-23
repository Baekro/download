# MP4 to GIF Converter

브라우저에서 동작하는 **비디오 → GIF 변환 도구**입니다.  
MP4 및 WebM 비디오 파일을 서버 업로드 없이 **클라이언트 사이드에서 직접 GIF로 변환**할 수 있어 개인정보 보호가 보장됩니다.

---

## 주요 기능

- **MP4 / WebM → GIF 변환**
  - 다양한 비디오 포맷 지원
- **커스터마이징 가능**
  - 품질, FPS, 해상도, 길이 조절
- **100% 클라이언트 사이드**
  - 파일이 서버로 전송되지 않음

---

## 설정 옵션

| 옵션 | 설명 | 권장값 |
|---|---|---|
| 품질 | GIF 인코딩 품질 (1 = 최저, 15 = 최적) | 10 |
| FPS | 초당 프레임 수 | 10 |
| 최대 너비 | 출력 GIF 최대 너비 (px) | 480 |
| 최대 길이 | 변환할 비디오 최대 길이 (초) | 10 |

---

## 기술 스택

- **HTML5**: 구조 및 마크업
- **CSS3**: 스타일링 (다크 테마, 반응형 디자인)
- **JavaScript**: 비디오 처리 및 변환 로직
- **gif.js**: GIF 인코딩 라이브러리

---

## 설치 및 실행

### 1. 저장소 클론

```bash
git clone https://github.com/yourusername/mp4-to-gif-converter.git
cd mp4-to-gif-converter
```
## 파일구조

mp4-to-gif-converter/
├── index.html
├── styles.css
├── script.js
└── README.md

## 이 프로젝트는 MIT 라이선스를 따르며, 학습 목적으로 제작되었습니다.
