import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { GifList } from '@gifs/components/gif-list/gif-list';
import { GifsService } from '@gifs/services/gifs';
import { map } from 'rxjs';

@Component({
  imports: [GifList],
  selector: 'gif-history',
  styles: ``,
  templateUrl: './gif-history.html',
})
export default class GifHistory {
  // 1. Inyectamos la ruta activa actual
  private route = inject(ActivatedRoute);
  private gifService = inject(GifsService);

  // 2. Transformamos { query: 'goku' } -> 'goku' (o '' si no existe)
  query$ = this.route.params.pipe(
    map((params) => params['query'] ?? '')
  );

  query = toSignal(this.route.params.pipe(
    map((params) => params['query'] ?? '')
  ))

  gifsByKey = computed(() => {
    const currentQuery = this.query();
    return currentQuery ? this.gifService.getHistoryGifs(currentQuery) : [];
  });

}
