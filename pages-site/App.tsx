import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthView } from "./auth-views";
import {
  DashboardArticleEditor,
  DashboardArticles,
  DashboardBookmarks,
  DashboardCategories,
  DashboardComments,
  DashboardOverview,
  DashboardSettings,
  DashboardShell,
} from "./dashboard-views";
import {
  ArticleView,
  CategoryView,
  HomeView,
  InstallView,
  NotFoundView,
  SearchView,
  SiteFooter,
  SiteHeader,
  type BeforeInstallPromptEvent,
} from "./public-views";
import {
  enrichArticles,
  loadStore,
  readingTime,
  resetDemoStore,
  saveStore,
  toSafeUser,
  uniqueSlug,
  type StoreData,
} from "./store";
import { ToastProvider, useToast } from "./ui";

function parseHash(): { path: string; search: URLSearchParams } {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const [rawPath, rawSearch = ""] = raw.split("?");
  const path = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  return { path, search: new URLSearchParams(rawSearch) };
}

function navigate(path: string) {
  const target = path.startsWith("/") ? `#${path}` : `#/${path}`;
  if (window.location.hash === target) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    window.location.hash = target;
  }
}

function KavoraAppInner() {
  const [store, setStore] = useState<StoreData>(() => loadStore());
  const [route, setRoute] = useState<{ path: string; search: URLSearchParams }>(() => parseHash());
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const toast = useToast();

  useEffect(() => {
    function onHashChange() {
      setRoute(parseHash());
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    function onBeforeInstall(event: Event) {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    }
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  const triggerInstall = useCallback(async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice.catch(() => ({ outcome: "dismissed" as const }));
    if (choice.outcome === "accepted") {
      toast.push("KavoraNews installed!");
      setInstallPrompt(null);
    }
  }, [installPrompt, toast]);

  const mutate = useCallback((updater: (prev: StoreData) => StoreData) => {
    setStore((prev) => {
      const next = updater(prev);
      return saveStore(next);
    });
  }, []);

  const currentUser = useMemo(
    () => toSafeUser(store.users.find((u) => u.id === store.sessionUserId)),
    [store.users, store.sessionUserId],
  );

  const enriched = useMemo(() => enrichArticles(store), [store]);

  const savedIds = useMemo(() => {
    if (!currentUser) return new Set<number>();
    return new Set(store.bookmarks.filter((b) => b.userId === currentUser.id).map((b) => b.articleId));
  }, [store.bookmarks, currentUser]);

  const handleLogin = useCallback(
    (email: string, password: string): string | null => {
      const clean = email.trim().toLowerCase();
      const found = store.users.find((u) => u.email.toLowerCase() === clean && u.password === password);
      if (!found) return "Those credentials do not match our records.";
      mutate((prev) => ({ ...prev, sessionUserId: found.id }));
      navigate("/dashboard");
      return null;
    },
    [store.users, mutate],
  );

  const handleSignup = useCallback(
    (name: string, email: string, password: string): string | null => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (cleanName.length < 2) return "Please enter your full name.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return "Please enter a valid email address.";
      if (password.length < 8) return "Password must be at least 8 characters.";
      if (store.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        return "An account with that email already exists.";
      }
      const newId = store.nextIds.user;
      mutate((prev) => ({
        ...prev,
        users: [
          ...prev.users,
          {
            id: newId,
            name: cleanName,
            email: cleanEmail,
            password,
            role: "editor",
            jobTitle: "Newsroom Contributor",
            bio: "New to the KavoraNews desk.",
            createdAt: new Date().toISOString(),
          },
        ],
        sessionUserId: newId,
        nextIds: { ...prev.nextIds, user: newId + 1 },
      }));
      navigate("/dashboard");
      return null;
    },
    [store.users, store.nextIds.user, mutate],
  );

  const handleLogout = useCallback(() => {
    mutate((prev) => ({ ...prev, sessionUserId: null }));
    navigate("/login");
  }, [mutate]);

  const handleToggleBookmark = useCallback(
    (articleId: number) => {
      if (!currentUser) return;
      const exists = store.bookmarks.some((b) => b.userId === currentUser.id && b.articleId === articleId);
      mutate((prev) => {
        if (exists) {
          return {
            ...prev,
            bookmarks: prev.bookmarks.filter((b) => !(b.userId === currentUser.id && b.articleId === articleId)),
          };
        }
        const id = prev.nextIds.bookmark;
        return {
          ...prev,
          bookmarks: [
            ...prev.bookmarks,
            { id, userId: currentUser.id, articleId, createdAt: new Date().toISOString() },
          ],
          nextIds: { ...prev.nextIds, bookmark: id + 1 },
        };
      });
      toast.push(exists ? "Removed from your reading list." : "Saved to your reading list.");
    },
    [currentUser, store.bookmarks, mutate, toast],
  );

  const handleSubmitComment = useCallback(
    (articleId: number, authorName: string, body: string) => {
      mutate((prev) => {
        const id = prev.nextIds.comment;
        return {
          ...prev,
          comments: [
            {
              id,
              articleId,
              authorName,
              body,
              status: "pending",
              createdAt: new Date().toISOString(),
            },
            ...prev.comments,
          ],
          nextIds: { ...prev.nextIds, comment: id + 1 },
        };
      });
    },
    [mutate],
  );

  const handleViewArticle = useCallback(
    (articleId: number) => {
      mutate((prev) => ({
        ...prev,
        articles: prev.articles.map((a) => (a.id === articleId ? { ...a, views: a.views + 1 } : a)),
      }));
    },
    [mutate],
  );

  const handleSaveArticle = useCallback(
    (payload: {
      id?: number;
      title: string;
      excerpt: string;
      content: string;
      categoryId: number | null;
      imageUrl: string;
      status: "published" | "draft";
      featured: boolean;
      tags: string[];
    }) => {
      const now = new Date().toISOString();
      mutate((prev) => {
        if (payload.id) {
          const otherSlugs = new Set(prev.articles.filter((a) => a.id !== payload.id).map((a) => a.slug));
          return {
            ...prev,
            articles: prev.articles.map((a) => {
              if (a.id !== payload.id) return a;
              const slug = payload.title !== a.title ? uniqueSlug(payload.title, otherSlugs) : a.slug;
              return {
                ...a,
                title: payload.title,
                slug,
                excerpt: payload.excerpt,
                content: payload.content,
                categoryId: payload.categoryId,
                imageUrl: payload.imageUrl,
                status: payload.status,
                featured: payload.featured,
                tags: payload.tags,
                readMinutes: readingTime(payload.content),
                publishedAt: payload.status === "published" ? a.publishedAt ?? now : null,
                updatedAt: now,
              };
            }),
          };
        }
        const id = prev.nextIds.article;
        const slugs = new Set(prev.articles.map((a) => a.slug));
        return {
          ...prev,
          articles: [
            {
              id,
              title: payload.title,
              slug: uniqueSlug(payload.title, slugs),
              excerpt: payload.excerpt,
              content: payload.content,
              categoryId: payload.categoryId,
              authorId: currentUser?.id ?? 1,
              authorName: currentUser?.name ?? "KavoraNews Desk",
              imageUrl: payload.imageUrl,
              status: payload.status,
              featured: payload.featured,
              tags: payload.tags,
              readMinutes: readingTime(payload.content),
              views: 0,
              publishedAt: payload.status === "published" ? now : null,
              createdAt: now,
              updatedAt: now,
            },
            ...prev.articles,
          ],
          nextIds: { ...prev.nextIds, article: id + 1 },
        };
      });
      navigate("/dashboard/articles");
    },
    [mutate, currentUser],
  );

  const handleToggleArticleStatus = useCallback(
    (articleId: number) => {
      const now = new Date().toISOString();
      mutate((prev) => ({
        ...prev,
        articles: prev.articles.map((a) => {
          if (a.id !== articleId) return a;
          const nextStatus = a.status === "published" ? "draft" : "published";
          return {
            ...a,
            status: nextStatus,
            publishedAt: nextStatus === "published" ? a.publishedAt ?? now : null,
            updatedAt: now,
          };
        }),
      }));
    },
    [mutate],
  );

  const handleDeleteArticle = useCallback(
    (articleId: number) => {
      mutate((prev) => ({
        ...prev,
        articles: prev.articles.filter((a) => a.id !== articleId),
        comments: prev.comments.filter((c) => c.articleId !== articleId),
        bookmarks: prev.bookmarks.filter((b) => b.articleId !== articleId),
      }));
    },
    [mutate],
  );

  const handleSaveCategory = useCallback(
    (payload: { id?: number; name: string; description: string; accent: string }) => {
      mutate((prev) => {
        if (payload.id) {
          const otherSlugs = new Set(prev.categories.filter((c) => c.id !== payload.id).map((c) => c.slug));
          return {
            ...prev,
            categories: prev.categories.map((c) =>
              c.id === payload.id
                ? {
                    ...c,
                    name: payload.name,
                    slug: payload.name !== c.name ? uniqueSlug(payload.name, otherSlugs) : c.slug,
                    description: payload.description,
                    accent: payload.accent,
                  }
                : c,
            ),
          };
        }
        const id = prev.nextIds.category;
        const slugs = new Set(prev.categories.map((c) => c.slug));
        return {
          ...prev,
          categories: [
            ...prev.categories,
            {
              id,
              name: payload.name,
              slug: uniqueSlug(payload.name, slugs),
              description: payload.description,
              accent: payload.accent,
              createdAt: new Date().toISOString(),
            },
          ],
          nextIds: { ...prev.nextIds, category: id + 1 },
        };
      });
    },
    [mutate],
  );

  const handleDeleteCategory = useCallback(
    (categoryId: number) => {
      mutate((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== categoryId),
        articles: prev.articles.map((a) => (a.categoryId === categoryId ? { ...a, categoryId: null } : a)),
      }));
    },
    [mutate],
  );

  const handleModerateComment = useCallback(
    (commentId: number, status: "approved" | "spam") => {
      mutate((prev) => ({
        ...prev,
        comments: prev.comments.map((c) => (c.id === commentId ? { ...c, status } : c)),
      }));
    },
    [mutate],
  );

  const handleDeleteComment = useCallback(
    (commentId: number) => {
      mutate((prev) => ({
        ...prev,
        comments: prev.comments.filter((c) => c.id !== commentId),
      }));
    },
    [mutate],
  );

  const handleUpdateProfile = useCallback(
    (name: string, jobTitle: string, bio: string): string | null => {
      if (!currentUser) return "Not signed in.";
      if (name.trim().length < 2) return "Please enter your name.";
      mutate((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? { ...u, name: name.trim(), jobTitle: jobTitle.trim(), bio: bio.trim().slice(0, 400) }
            : u,
        ),
      }));
      return null;
    },
    [currentUser, mutate],
  );

  const handleChangePassword = useCallback(
    (currentPassword: string, newPassword: string): string | null => {
      if (!currentUser) return "Not signed in.";
      const userRecord = store.users.find((u) => u.id === currentUser.id);
      if (!userRecord || userRecord.password !== currentPassword) return "Your current password is incorrect.";
      mutate((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, password: newPassword } : u)),
      }));
      return null;
    },
    [currentUser, store.users, mutate],
  );

  const handleResetDemo = useCallback(() => {
    const fresh = resetDemoStore();
    setStore({ ...fresh, sessionUserId: currentUser?.id ?? 1 });
  }, [currentUser?.id]);

  const { path, search } = route;

  if (path === "/login" || path === "/signup") {
    if (currentUser) {
      navigate("/dashboard");
      return null;
    }
    return <AuthView mode={path === "/login" ? "login" : "signup"} onLogin={handleLogin} onSignup={handleSignup} />;
  }

  if (path === "/dashboard" || path.startsWith("/dashboard/")) {
    if (!currentUser) {
      navigate("/login");
      return null;
    }
    const pendingComments = store.comments.filter((c) => c.status === "pending").length;
    const drafts = store.articles.filter((a) => a.status === "draft").length;
    const savedStories = store.bookmarks
      .filter((b) => b.userId === currentUser.id)
      .map((b) => enriched.find((a) => a.id === b.articleId))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    let content: React.ReactNode = null;
    if (path === "/dashboard") {
      content = <DashboardOverview user={currentUser} store={store} articles={enriched} />;
    } else if (path === "/dashboard/articles") {
      content = (
        <DashboardArticles
          articles={enriched}
          onToggleStatus={handleToggleArticleStatus}
          onDelete={handleDeleteArticle}
        />
      );
    } else if (path === "/dashboard/articles/new") {
      content = (
        <DashboardArticleEditor
          mode="create"
          categories={store.categories}
          authorName={currentUser.name}
          onSave={handleSaveArticle}
        />
      );
    } else if (/^\/dashboard\/articles\/\d+\/edit$/.test(path)) {
      const id = Number(path.split("/")[3]);
      const target = store.articles.find((a) => a.id === id);
      content = target ? (
        <DashboardArticleEditor
          mode="edit"
          categories={store.categories}
          initial={target}
          authorName={currentUser.name}
          onSave={handleSaveArticle}
        />
      ) : (
        <NotFoundView />
      );
    } else if (path === "/dashboard/categories") {
      content = (
        <DashboardCategories
          categories={store.categories}
          articles={enriched}
          onSaveCategory={handleSaveCategory}
          onDeleteCategory={handleDeleteCategory}
        />
      );
    } else if (path === "/dashboard/comments") {
      content = (
        <DashboardComments
          comments={store.comments}
          articles={enriched}
          onModerate={handleModerateComment}
          onDelete={handleDeleteComment}
        />
      );
    } else if (path === "/dashboard/bookmarks") {
      content = <DashboardBookmarks stories={savedStories} onRemove={handleToggleBookmark} />;
    } else if (path === "/dashboard/settings") {
      content = (
        <DashboardSettings
          user={currentUser}
          publishedCount={store.articles.filter((a) => a.status === "published").length}
          savedCount={savedStories.length}
          installPrompt={installPrompt}
          onTriggerInstall={triggerInstall}
          onUpdateProfile={handleUpdateProfile}
          onChangePassword={handleChangePassword}
          onResetDemo={handleResetDemo}
          onLogout={handleLogout}
        />
      );
    } else {
      content = <NotFoundView />;
    }

    return (
      <DashboardShell
        user={currentUser}
        pathname={path}
        pendingComments={pendingComments}
        drafts={drafts}
        savedCount={savedStories.length}
        onLogout={handleLogout}
        onNavigate={navigate}
      >
        {content}
      </DashboardShell>
    );
  }

  let publicContent: React.ReactNode = null;
  if (path === "/") {
    publicContent = (
      <HomeView
        articles={enriched}
        categories={store.categories}
        savedIds={savedIds}
        isAuthenticated={Boolean(currentUser)}
        onToggleBookmark={handleToggleBookmark}
      />
    );
  } else if (path.startsWith("/article/")) {
    const slug = decodeURIComponent(path.replace("/article/", ""));
    publicContent = (
      <ArticleView
        slug={slug}
        articles={enriched}
        comments={store.comments}
        savedIds={savedIds}
        isAuthenticated={Boolean(currentUser)}
        onToggleBookmark={handleToggleBookmark}
        onSubmitComment={handleSubmitComment}
        onViewArticle={handleViewArticle}
      />
    );
  } else if (path.startsWith("/category/")) {
    const slug = decodeURIComponent(path.replace("/category/", ""));
    publicContent = (
      <CategoryView
        slug={slug}
        categories={store.categories}
        articles={enriched}
        savedIds={savedIds}
        isAuthenticated={Boolean(currentUser)}
        onToggleBookmark={handleToggleBookmark}
      />
    );
  } else if (path === "/search") {
    publicContent = (
      <SearchView
        initialQuery={search.get("q") ?? ""}
        initialCategory={search.get("category") ?? ""}
        categories={store.categories}
        articles={enriched}
        savedIds={savedIds}
        isAuthenticated={Boolean(currentUser)}
        onToggleBookmark={handleToggleBookmark}
        onNavigate={navigate}
      />
    );
  } else if (path === "/install") {
    publicContent = <InstallView installPrompt={installPrompt} onTriggerInstall={triggerInstall} />;
  } else {
    publicContent = <NotFoundView />;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader user={currentUser} categories={store.categories} pathname={path} onNavigate={navigate} />
      <main className="flex-1">{publicContent}</main>
      <SiteFooter categories={store.categories} />
    </div>
  );
}

export function App() {
  return (
    <ToastProvider>
      <KavoraAppInner />
    </ToastProvider>
  );
}
