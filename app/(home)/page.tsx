import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  Download,
  GitBranch,
  GitPullRequest,
  Play,
  SquareTerminal,
} from "lucide-react";
import Link from "next/link";
import { FaqSection } from "@/components/faq-section";
import { StructuredData } from "@/components/structured-data";
import { blogPosts, formatBlogDate } from "@/lib/blog";
import { getFaqs } from "@/lib/faqs";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import styles from "./home.module.css";

const gettingStarted = [
  {
    href: "/docs/chto-takoe-orca",
    title: "Знакомство с Orca",
    description: "Что умеет среда разработки и как в ней работают агенты.",
    icon: BookOpen,
  },
  {
    href: "/docs/reference/install",
    title: "Установка",
    description: "Версии для macOS, Windows и Linux. Каналы обновлений.",
    icon: Download,
  },
  {
    href: "/docs/reference/first-session",
    title: "Первая сессия",
    description: "Запустите трёх агентов и сравните их изменения.",
    icon: Play,
  },
];

const scenarios = [
  {
    title: "Агенты",
    description: "Claude Code, Codex и Cursor CLI",
    href: "/docs/agents/supported",
    icon: Bot,
  },
  {
    title: "Рабочие деревья",
    description: "Отдельный worktree для каждой задачи",
    href: "/docs/model/worktrees",
    icon: GitBranch,
  },
  {
    title: "Проверка кода",
    description: "Diff, комментарии и pull request",
    href: "/docs/review/diff-viewer",
    icon: GitPullRequest,
  },
  {
    title: "Команды и автоматизация",
    description: "Работа с Orca из терминала",
    href: "/docs/cli/overview",
    icon: SquareTerminal,
  },
];

const worktrees = [
  { branch: "fix/login", agent: "Codex" },
  { branch: "docs/setup", agent: "Claude Code" },
  { branch: "test/api", agent: "Cursor CLI" },
];

export default function HomePage() {
  const faqItems = getFaqs("/");
  const [latestPost] = blogPosts;

  return (
    <main className={`guide-shell ${styles.home}`}>
      <StructuredData data={[organizationJsonLd, websiteJsonLd]} />

      <section className={styles.hero} aria-labelledby="home-title">
        <div>
          <p className="guide-label">Независимая документация</p>
          <h1 className="guide-title" id="home-title">
            Руководство <br />
            по Orca ADE
          </h1>
          <p className={styles.heroCopy}>
            Документация на русском языке. Установите Orca, запустите ИИ-агентов
            в отдельных git worktree и проверьте их изменения.
          </p>
          <div className={styles.heroActions}>
            <Link className="guide-button guide-button-primary" href="/docs">
              Документация
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link className="guide-text-link" href="/docs/updates">
              Что нового
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <figure className={styles.workflow}>
          <div className={styles.diagram}>
            <div className={styles.diagramRoot}>
              <GitBranch size={16} aria-hidden="true" /> <code>main</code>
            </div>
            <ul
              className={styles.branches}
              aria-label="Пример рабочих деревьев"
            >
              {worktrees.map(({ branch, agent }) => (
                <li key={branch}>
                  <span className={styles.branchNode} aria-hidden="true" />
                  <code>{branch}</code>
                  <span className={styles.agent}>{agent}</span>
                </li>
              ))}
            </ul>
          </div>
          <figcaption className={styles.diagramCaption}>
            <Link
              href="/docs/model/worktrees"
              aria-label="Как устроены worktree"
              className={styles.diagramLink}
            >
              Один репозиторий, три worktree
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </figcaption>
        </figure>
      </section>

      <section className={styles.section} aria-labelledby="essentials">
        <div className={styles.sectionHeader}>
          <h2 className="guide-heading" id="essentials">
            Главное
          </h2>
          <Link className="guide-text-link" href="/docs">
            Все разделы <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <ul className={styles.startList}>
          {gettingStarted.map(({ href, title, description, icon: Icon }) => (
            <li key={href}>
              <Link className={styles.startLink} href={href}>
                <span className={styles.startIcon}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                <ArrowUpRight
                  className={styles.startArrow}
                  size={18}
                  aria-hidden="true"
                />
                <h3>{title}</h3>
                <p>{description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.splitSection} aria-labelledby="what-is-orca">
        <h2 className="guide-heading" id="what-is-orca">
          Что такое Orca ADE?
        </h2>
        <div className={styles.sectionCopy}>
          <p>
            Orca объединяет в настольном приложении несколько консольных
            ИИ-агентов. Для каждой задачи она создаёт отдельное рабочее дерево
            Git, открывает терминал агента, браузер и просмотр изменений.
          </p>
          <p>
            Агенты работают изолированно. Разработчик сравнивает результаты,
            комментирует строки diff, запускает проверки и отправляет выбранную
            ветку в pull request.
          </p>
          <Link className="guide-text-link" href="/docs/chto-takoe-orca">
            Возможности и ограничения Orca
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="choose-route">
        <div className={styles.sectionHeader}>
          <h2 className="guide-heading" id="choose-route">
            Рабочие сценарии
          </h2>
        </div>
        <ul className={styles.scenarios}>
          {scenarios.map(({ title, description, href, icon: Icon }) => (
            <li key={href}>
              <Link href={href}>
                <Icon size={18} aria-hidden="true" />
                <span>
                  <strong>{title}</strong>
                  <span>{description}</span>
                </span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {latestPost && (
        <section className={styles.splitSection} aria-labelledby="from-blog">
          <div>
            <h2 className="guide-heading" id="from-blog">
              Из блога
            </h2>
            <Link className="guide-text-link" href="/blog">
              Все статьи <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className={styles.featuredPost}>
            <time dateTime={latestPost.data.publishedAt}>
              {formatBlogDate(latestPost.data.publishedAt)}
            </time>
            <h3>
              <Link href={latestPost.url}>{latestPost.data.title}</Link>
            </h3>
            <p>{latestPost.data.description}</p>
          </div>
        </section>
      )}

      <section className={styles.splitSection} aria-labelledby="editorial">
        <h2 className="guide-heading" id="editorial">
          О проекте
        </h2>
        <div className={styles.sectionCopy}>
          <p>
            Orca Guide выпускает независимая редакция. В переводах мы указываем
            первоисточник, редактора и дату обновления. Проверенные примеры
            сообщества дополняют документацию.
          </p>
          <ul className={styles.trustLinks}>
            <li>
              <Link className="guide-text-link" href="/docs/community/about">
                Редакция и контакты
              </Link>
            </li>
            <li>
              <Link
                className="guide-text-link"
                href="/docs/community/editorial-policy"
              >
                Редакционная политика
              </Link>
            </li>
            <li>
              <Link
                className="guide-text-link"
                href="/docs/community/how-to-contribute"
              >
                Предложить исправление
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <FaqSection path="/" items={faqItems} />
    </main>
  );
}
