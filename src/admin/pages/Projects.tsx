import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { BriefcaseBusiness, ExternalLink, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Img } from '@/components/Img'
import type { Project } from '@/data/types'
import { cn } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { TableSkeleton, useFakeLoading } from '../components/loading'
import { PageHeader } from '../components/PageHeader'
import { SearchInput } from '../components/SearchInput'
import { PublishBadge } from '../components/status'
import { FilterSelect, ListCard, RowActions } from '../secondary/kit'
import { SECTORS } from '../secondary/constants'

export default function AdminProjectsPage() {
  const projects = useDemoStore((s) => s.projects)
  const upsert = useDemoStore((s) => s.upsert)
  const remove = useDemoStore((s) => s.remove)
  const log = useDemoStore((s) => s.log)
  const navigate = useNavigate()
  const loading = useFakeLoading()
  const [q, setQ] = useState('')
  const [sector, setSector] = useState<string>('all')
  const [toDelete, setToDelete] = useState<Project | null>(null)

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return projects
      .filter((p) => sector === 'all' || p.sector === sector)
      .filter((p) => !term || [p.title, p.clientName, p.location].some((v) => v.toLowerCase().includes(term)))
      .sort((a, b) => a.sortOrder - b.sortOrder)
  }, [projects, q, sector])

  const toggleFeatured = (p: Project) => {
    upsert('projects', { ...p, featured: !p.featured })
    toast.success(p.featured ? 'Removed from featured' : 'Marked as featured', { description: p.title })
  }

  return (
    <>
      <PageHeader
        title="Projects"
        description="Case studies shown on the Projects page and the home page."
        actions={
          <Button asChild>
            <Link to="/admin/projects/new">
              <Plus /> New project
            </Link>
          </Button>
        }
      />
      <ListCard
        toolbar={
          <>
            <SearchInput value={q} onChange={setQ} placeholder="Search title, client or location" className="flex-1" label="Search projects" />
            <FilterSelect label="Filter by sector" value={sector} onChange={setSector} options={[{ value: 'all', label: 'All sectors' }, ...SECTORS.map((s) => ({ value: s, label: s }))]} className="sm:w-52" />
          </>
        }
      >
        {loading ? (
          <TableSkeleton rows={6} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={BriefcaseBusiness}
            title="No projects found"
            description="Showcase installations to build trust with new buyers."
            action={
              <Button asChild>
                <Link to="/admin/projects/new">
                  <Plus /> Add a project
                </Link>
              </Button>
            }
          />
        ) : (
          <Table className="text-[13px]">
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Sector</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-center">Featured</TableHead>
                <TableHead className="w-10">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="min-w-72">
                    <Link to={`/admin/projects/${p.id}`} className="flex items-center gap-3">
                      <Img mediaId={p.imageIds[0]} width={160} className="h-10 w-14 shrink-0 rounded-md" />
                      <span className="min-w-0">
                        <span className="line-clamp-1 font-medium hover:text-amber-strong">{p.title}</span>
                        {p.year > 0 && <span className="text-[11.5px] text-muted-foreground">{p.year}</span>}
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{p.clientName}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{p.sector}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{p.location}</TableCell>
                  <TableCell>
                    <PublishBadge status={p.status} />
                  </TableCell>
                  <TableCell className="text-center">
                    <button
                      type="button"
                      onClick={() => toggleFeatured(p)}
                      aria-pressed={p.featured}
                      aria-label={p.featured ? `Unfeature ${p.title}` : `Feature ${p.title}`}
                      className="cursor-pointer rounded p-1 hover:bg-muted"
                    >
                      <Star className={cn('size-4', p.featured ? 'fill-primary text-primary' : 'text-muted-foreground/50')} />
                    </button>
                  </TableCell>
                  <TableCell>
                    <RowActions label={p.title}>
                      <DropdownMenuItem onSelect={() => navigate(`/admin/projects/${p.id}`)}>
                        <Pencil /> Edit
                      </DropdownMenuItem>
                      {p.status === 'published' && (
                        <DropdownMenuItem onSelect={() => window.open(`/projects/${p.slug}`, '_blank', 'noopener')}>
                          <ExternalLink /> View on site
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onSelect={() => setToDelete(p)}>
                        <Trash2 /> Delete
                      </DropdownMenuItem>
                    </RowActions>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </ListCard>
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete project?"
        description={`“${toDelete?.title}” will be removed from the website.`}
        onConfirm={() => {
          if (!toDelete) return
          remove('projects', toDelete.id)
          log('deleted project', toDelete.title, '/admin/projects')
          toast.success('Project deleted')
          setToDelete(null)
        }}
      />
    </>
  )
}
