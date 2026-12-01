import { Component, inject, signal } from '@angular/core';
import { GifList } from '@gifs/components/gif-list/gif-list';
import { Gif } from '@gifs/interfaces/gif.interface';
import { GifsService } from '@gifs/services/gifs';

@Component({
  imports: [GifList],
  selector: 'app-search-page',
  styleUrl: './search-page.css',
  templateUrl: './search-page.html',
})
export default class SearchPage {
  gifs = signal<Gif[]>([]);
  gifService = inject(GifsService)

  onSearch(query: string) {
    const cleanQuery = query.trim();
    if (!cleanQuery) return;

    this.gifService.searchGifs(cleanQuery).subscribe((resp) => {
      this.gifs.set(resp);
    });
  }


}
