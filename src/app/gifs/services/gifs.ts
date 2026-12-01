import { HttpClient } from '@angular/common/http';
import { computed, Inject, inject, Service, signal } from '@angular/core';
import { environment } from '@environments/environment';
import { Gif } from '@gifs/interfaces/gif.interface';
import { GiphyResponse } from '@gifs/interfaces/giphy.interfaces';
import { GifMapper } from '@gifs/mapper/gif.mapper';
import { map, Observable, tap } from 'rxjs';

@Service()
export class GifsService {

  private http = inject(HttpClient);
  // Estado reactivo: lista de gifs y bandera de carga
  trendingGifs = signal<Gif[]>([]);
  trendingGifsLoading = signal(true);
  gifs = signal<Gif[]>([]);

  searchHistory = signal<Record<string, Gif[]>>({});
  searchHistoryKeys = computed(() => Object.keys(this.searchHistory()));

  constructor() {
    console.log('GifService inicializado');
    this.loadTrendingGifs();
  }

  loadTrendingGifs(){
    this.http.get<GiphyResponse>(`${environment.giphyUrl}/gifs/trending`, {
      params: {
        api_key: environment.giphyApiKey,
        limit: 20,
      },
   }
   ).subscribe((resp) => {
        const gifs = GifMapper.mapGiphyItemsToGifArray(resp.data);
        this.trendingGifs.set(gifs);
        this.trendingGifsLoading.set(false);
        console.log({ gifs });
      });
  }

  searchGifs( query: string):Observable<Gif[]>{
  return  this.http.get<GiphyResponse>(`${environment.giphyUrl}/gifs/search`, {
      params: {
        api_key: environment.giphyApiKey,
        limit: 20,
        q:query,
      },
   }
   ).pipe(
    map(({ data }) => data),
    map((items) => GifMapper.mapGiphyItemsToGifArray(items)),
    tap((items) => {
        this.searchHistory.update((history) => ({
          ...history,
          [query.toLowerCase()]: items,
        }));
      }),
      tap(()=>{console.log(this.searchHistory())})
   )
  }

  getHistoryGifs(query: string): Gif[] {
    console.log(this.searchHistory())
  return this.searchHistory()[query.toLowerCase()] ?? [];
}
}
