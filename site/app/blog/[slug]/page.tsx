import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import CopyCommand from '../copy-command';
import { notFound } from 'next/navigation';
import { BLOG_POSTS } from '../posts';
import PublicationDate from '../publication-date';

type BlogPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return BLOG_POSTS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((entry) => entry.slug === slug);

  if (!post) return {};

  const title = `${post.title} | Noriaki Kishida`;
  const url = `/blog/${post.slug}`;

  return {
    title,
    description: post.summary,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      title,
      description: post.summary,
      url,
      siteName: 'Noriaki Kishida',
      publishedTime: post.publishedOn,
    },
    twitter: { card: 'summary', title, description: post.summary },
  };
}

export default async function BlogPostPage({ params }: BlogPageProps) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((entry) => entry.slug === slug);

  if (!post) notFound();

  return (
    <div className="wrap">
      <article className="blog-post section">
        <header>
          <Link className="text-link blog-back" href="/blog">Back to personal blog</Link>
          <h1>{post.title}</h1>
          <PublicationDate date={post.publishedOn} />
          <p className="blog-summary">{post.summary}</p>
        </header>

        {post.sections.map(({ heading, paragraphs, figure, reference }) => (
          <section className="blog-post-section" key={heading ?? paragraphs[0]}>
            {heading && <h2>{heading}</h2>}
            {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {reference && <a className="text-link" href={reference.href}>{reference.label}</a>}
            {figure && (
              <figure>
                <Image src={figure.src} alt={figure.alt} width={figure.width} height={figure.height} unoptimized />
                <figcaption>{figure.caption}</figcaption>
              </figure>
            )}
          </section>
        ))}

        {post.command && <CopyCommand command={post.command} />}

        {post.related && (
          <footer>
            <Link className="text-link" href={post.related.href}>{post.related.label}</Link>
          </footer>
        )}
      </article>
    </div>
  );
}
