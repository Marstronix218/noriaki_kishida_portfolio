import type { Metadata } from 'next';
import Link from 'next/link';
import { BLOG_POSTS } from './posts';
import PublicationDate from './publication-date';

const title = 'Personal blog | Noriaki Kishida';
const description = 'Notes on building software and what I learn along the way.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/blog' },
  openGraph: { type: 'website', title, description, url: '/blog', siteName: 'Noriaki Kishida' },
  twitter: { card: 'summary', title, description },
};

export default function BlogPage() {
  const posts = BLOG_POSTS.toSorted((a, b) => b.publishedOn.localeCompare(a.publishedOn));

  return (
    <section className="blog-index wrap section" aria-labelledby="blog-title">
      <header className="blog-intro">
        <h1 id="blog-title">Personal blog</h1>
        <p>{description}</p>
      </header>
      <ul className="blog-list" role="list">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link className="blog-entry" href={`/blog/${post.slug}`}>
              <div>
                <h2>{post.title}</h2>
                <PublicationDate date={post.publishedOn} />
              </div>
              <p>{post.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
