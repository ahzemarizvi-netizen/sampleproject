import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { RootLayout } from '@/pages/RootLayout'
import HomePage from '@/pages/HomePage'

// Route-level code splitting keeps the initial bundle focused on the homepage.
const CollectionPage = lazy(() => import('@/pages/CollectionPage'))
const ProductPage = lazy(() => import('@/pages/ProductPage'))
const AboutPage = lazy(() => import('@/pages/AboutPage'))
const DiscoverPage = lazy(() => import('@/pages/DiscoverPage'))
const ContactPage = lazy(() => import('@/pages/ContactPage'))
const CartPage = lazy(() => import('@/pages/CartPage'))
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage'))
const AccountPage = lazy(() => import('@/pages/AccountPage'))
const InfoPage = lazy(() => import('@/pages/InfoPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

const page = (el: React.ReactNode) => <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>{el}</Suspense>

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'collections', element: page(<CollectionPage />) },
      { path: 'product/:slug', element: page(<ProductPage />) },
      { path: 'about', element: page(<AboutPage />) },
      { path: 'discover', element: page(<DiscoverPage />) },
      { path: 'contact', element: page(<ContactPage />) },
      { path: 'cart', element: page(<CartPage />) },
      { path: 'checkout', element: page(<CheckoutPage />) },
      { path: 'account', element: page(<AccountPage />) },
      { path: 'shipping-returns', element: page(<InfoPage slug="shipping-returns" />) },
      { path: 'privacy', element: page(<InfoPage slug="privacy" />) },
      { path: 'terms', element: page(<InfoPage slug="terms" />) },
      { path: '*', element: page(<NotFoundPage />) },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
