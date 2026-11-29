This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## 使用套件

| 套件 | 版本 | 用途 |
| --- | --- | --- |
| cheerio | ^1.2.0 | 二手查詢指令文件有提到；程式碼目前沒有引用 |
| lucide-react | ^1.21.0 | 圖示 |
| next | 16.4.5 | 網站框架 |
| react | 19.2.4 | 介面 |
| react-dom | 19.2.4 | 介面 |
| @tailwindcss/postcss | ^4 | Tailwind 編譯 |
| eslint | ^10.15.0 | 程式檢查 |
| eslint-config-next | 16.4.5 | Next.js 檢查規則 |
| playwright | ^1.61.0 | 腳本用瀏覽器自動化 |
| sharp | ^0.35.6 | 壓縮商品圖片（scripts/optimize-images.mjs） |
| tailwindcss | ^4 | 樣式 |
| typescript | ^6.0.3 | 型別檢查 |

（型別套件 `@types/*` 不列出。）

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
