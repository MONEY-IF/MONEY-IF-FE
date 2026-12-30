// 모아 그림은 저장소에 없다 (src/assets/moa-still/.gitignore). 파일이 없으면 undefined라서 화면은 그림 없이 그려진다.
const files = import.meta.glob<string>('../../assets/moa-still/*.png', {
  eager: true,
  import: 'default',
})

export function moaImage(name: string): string | undefined {
  return files[`../../assets/moa-still/${name}.png`]
}
