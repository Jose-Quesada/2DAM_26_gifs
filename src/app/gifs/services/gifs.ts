import { HttpClient } from '@angular/common/http';
import { computed, effect, Inject, inject, Service, signal } from '@angular/core';
import { environment } from '@environments/environment';
import { Gif } from '@gifs/interfaces/gif.interface';
import { GiphyResponse } from '@gifs/interfaces/giphy.interfaces';
import { GifMapper } from '@gifs/mapper/gif.mapper';
import { map, Observable, tap } from 'rxjs';


const GIF_KEY = 'gifs';

const loadFromLocalStorage = (): Record<string, Gif[]> => {
  const gifsFromLocalStorage = localStorage.getItem(GIF_KEY) ?? '{}';
  const gifs = JSON.parse(gifsFromLocalStorage);
  return gifs;
};


@Service()
export class GifsService {

  private http = inject(HttpClient);
  // Estado reactivo: lista de gifs y bandera de carga
  trendingGifs = signal<Gif[]>([]);
  trendingGifsLoading = signal(true);
  gifs = signal<Gif[]>([]);

  private trendingPage = signal(0);

  searchHistory = signal<Record<string, Gif[]>>(loadFromLocalStorage());
  searchHistoryKeys = computed(() => Object.keys(this.searchHistory()));

  // SEÑAL COMPUTADA: Transforma Gif[] en Gif[][] (grupos de 3)
  trendingGifGroup = computed<Gif[][]>(() => {
    const groups: Gif[][] = [];

    for (let i = 0; i < this.trendingGifs().length; i += 3) {
      groups.push(this.trendingGifs().slice(i, i + 3));
    }

    return groups;
  });

  constructor() {
    console.log('GifService inicializado');
    this.loadTrendingGifs();
  }

  loadTrendingGifs(){
    if (this.trendingGifsLoading()) return;

    this.trendingGifsLoading.set(true);

    this.http.get<GiphyResponse>(`${environment.giphyUrl}/gifs/trending`, {
      params: {
        api_key: environment.giphyApiKey,
        limit: 20,
        offset: this.trendingPage() * 20, // 2. Paginación por offset
      },
   }
   ).subscribe((resp) => {
        const gifs = GifMapper.mapGiphyItemsToGifArray(resp.data);
        this.trendingGifs.update((currentGifs) => [...currentGifs, ...gifs]);
        this.trendingGifsLoading.set(false);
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

saveGifsToLocalStorage = effect(() => {
  const historyString = JSON.stringify(this.searchHistory());
  localStorage.setItem(GIF_KEY, historyString);
});
}
