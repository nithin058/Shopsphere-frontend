import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Inventorys } from './inventorys';

describe('Inventorys', () => {
  let component: Inventorys;
  let fixture: ComponentFixture<Inventorys>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Inventorys],
    }).compileComponents();

    fixture = TestBed.createComponent(Inventorys);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
