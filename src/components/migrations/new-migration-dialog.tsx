"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus } from "lucide-react"
import { useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function NewMigrationDialog() {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90 text-white font-semibold gap-2 h-9">
          <div className="bg-white/20 p-0.5 rounded-sm border border-white/10 flex items-center justify-center">
            <Plus className="h-3.5 w-3.5 stroke-[3px]" />
          </div>
          New Migration
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Configure New Migration</DialogTitle>
          <DialogDescription>
            Initialize a new data pipeline job between source and target environments.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Job Name</Label>
            <Input id="name" placeholder="e.g. Q4 Sales Reconciliation" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="source">Source System</Label>
              <Select>
                <SelectTrigger id="source">
                  <SelectValue placeholder="Source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mysql">MySQL Cluster</SelectItem>
                  <SelectItem value="postgresql">PostgreSQL</SelectItem>
                  <SelectItem value="mongodb">MongoDB Atlas</SelectItem>
                  <SelectItem value="s3">AWS S3 Bucket</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="target">Target System</Label>
              <Select>
                <SelectTrigger id="target">
                  <SelectValue placeholder="Target" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="snowflake">Snowflake</SelectItem>
                  <SelectItem value="bigquery">Google BigQuery</SelectItem>
                  <SelectItem value="redshift">AWS Redshift</SelectItem>
                  <SelectItem value="databricks">Databricks</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button type="submit" onClick={() => setOpen(false)} className="w-full font-bold">Start Migration Job</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
