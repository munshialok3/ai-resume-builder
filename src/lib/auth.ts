import { NextAuthOptions, getServerSession } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import { supabaseAdmin } from '@/lib/supabase'

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== 'google') return false
      try {
        const { error } = await supabaseAdmin
          .from('users')
          .upsert({
            email: user.email!,
            name: user.name,
            avatar_url: user.image,
            google_id: account.providerAccountId,
          }, { onConflict: 'google_id' })
        if (error) { console.error('Supabase upsert error:', error); return false }
        return true
      } catch (err) {
        console.error('SignIn error:', err)
        return false
      }
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        const { data } = await supabaseAdmin
          .from('users')
          .select('id')
          .eq('google_id', token.sub)
          .single()
        if (data) {
          ;(session.user as any).id = data.id
          ;(session.user as any).googleId = token.sub
        }
      }
      return session
    },
    async jwt({ token, account }) {
      if (account) token.sub = account.providerAccountId
      return token
    },
  },
  pages: { signIn: '/', error: '/' },
  secret: process.env.NEXTAUTH_SECRET,
}

export async function auth() {
  return getServerSession(authOptions)
}
