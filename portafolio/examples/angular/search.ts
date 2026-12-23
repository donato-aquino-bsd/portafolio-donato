import { Component, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { AsyncPipe } from "@angular/common";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { catchError, distinctUntilChanged, map, of, switchMap } from "rxjs";

// Register provideHttpClient() in the host application.
// GET /api/search?q=SQL returns an array of {id, title}.
interface Hit {
  id: number;
  title: string;
}
@Component({
  selector: "report-search",
  imports: [AsyncPipe, ReactiveFormsModule],
  template: ` <label
      >Search <input type="search" [formControl]="query"
    /></label>
    @if (results | async; as state) {
      @if (state.failed) {
        <p role="alert">Search unavailable</p>
      }
      @for (item of state.items; track item.id) {
        <p>{{ item.title }}</p>
      }
    }`,
})
export class ReportSearch {
  private readonly http = inject(HttpClient);
  readonly query = new FormControl("", { nonNullable: true });
  readonly results = this.query.valueChanges.pipe(
    map((text) => text.trim()),
    distinctUntilChanged(),
    switchMap((q) =>
      q
        ? this.http.get<Hit[]>("/api/search", { params: { q } }).pipe(
            map((items) => ({ items, failed: false })),
            catchError(() => of({ items: [], failed: true })),
          )
        : of({ items: [], failed: false }),
    ),
  );
}
