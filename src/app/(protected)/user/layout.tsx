import { redirect } from 'next/navigation'
import { RoleWrapper } from '@/components/Auth/RoleWrapper'
import { currentUser } from '@/lib/auth/auth'
import Header from '@/components/Header/Header'
import { StaticNavigation } from '@/components/Navbar/StaticNavigation'
import UserBar from '@/components/UserBar/UserBar'
import Wrapper from '@/components/Wrapper/Wrapper'

export default async function UserLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  if (!(await currentUser())) redirect('/auth/login')

  return (
    <RoleWrapper allowedRole={['USER', 'ADMIN', 'TEST']}>
      <Header staticNavigation={<StaticNavigation />} />
      <UserBar />
      <Wrapper>{children}</Wrapper>
    </RoleWrapper>
  )
}
