content = open('src/app/profile/page.tsx', encoding='utf-8').read()
content = content.replace('export default function ProfilePage()', "export const dynamic = 'force-dynamic';\n\nexport default function ProfilePage()")
open('src/app/profile/page.tsx', 'w', encoding='utf-8').write(content)
print('Fixed!')
