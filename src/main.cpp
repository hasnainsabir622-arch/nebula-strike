#include <SFML/Audio.hpp>
#include <SFML/Graphics.hpp>
#include <algorithm>
#include <cstdlib>
#include <string>
#include <vector>

struct Shot { sf::Sprite sprite; float speed = 650.f; };
struct Foe { sf::Sprite sprite; float speed = 150.f; int hp = 1; };

int main() {
    constexpr unsigned W=900, H=650;
    sf::RenderWindow window(sf::VideoMode({W,H}), "NEBULA STRIKE");
    window.setFramerateLimit(60);

    sf::Texture bgTex, playerTex, enemyTex, bulletTex, bossTex;
    sf::Font font;
    if (!bgTex.loadFromFile("assets/images/background.png") ||
        !playerTex.loadFromFile("assets/images/player.png") ||
        !enemyTex.loadFromFile("assets/images/enemy.png") ||
        !bulletTex.loadFromFile("assets/images/bullet.png") ||
        !bossTex.loadFromFile("assets/images/boss.png") ||
        !font.openFromFile("assets/fonts.ttf")) return 1;

    sf::Sprite background(bgTex);
    sf::Sprite player(playerTex);
    player.setOrigin({50.f,55.f});
    player.setPosition({W/2.f,H-75.f});
    sf::Text hud(font), title(font), subtitle(font), gameOverText(font);
    hud.setCharacterSize(22); hud.setFillColor(sf::Color(190,230,255));
    title.setString("NEBULA STRIKE"); title.setCharacterSize(48);
    title.setFillColor(sf::Color(110,220,255)); title.setPosition({285.f,28.f});
    subtitle.setCharacterSize(17); subtitle.setFillColor(sf::Color(170,190,220));
    subtitle.setString("WASD / ARROWS  MOVE     SPACE  FIRE     ESC  QUIT");
    subtitle.setPosition({220.f,88.f});

    sf::SoundBuffer shootBuf, boomBuf;
    sf::Sound shootSound(shootBuf), boomSound(boomBuf);
    const bool audioReady = shootBuf.loadFromFile("assets/audio/shoot.wav") &&
                            boomBuf.loadFromFile("assets/audio/explosion.wav");
    if (audioReady) { shootSound.setBuffer(shootBuf); boomSound.setBuffer(boomBuf); }

    std::vector<Shot> shots;
    std::vector<Foe> foes;
    sf::Clock clock;
    float spawn=0.f, fire=0.f, invulnerable=0.f;
    int score=0, lives=3, wave=1;
    bool ended=false;
    sf::RectangleShape hpBar({180.f,8.f});
    hpBar.setFillColor(sf::Color(80,220,255));

    while(window.isOpen()) {
        while(auto event=window.pollEvent()) {
            if(event->is<sf::Event::Closed>()) window.close();
            if(auto key=event->getIf<sf::Event::KeyPressed>()) {
                if(key->code==sf::Keyboard::Key::Escape) window.close();
                if(ended && key->code==sf::Keyboard::Key::Enter) {
                    shots.clear(); foes.clear(); score=0; lives=3; wave=1;
                    ended=false; spawn=0.f; player.setPosition({W/2.f,H-75.f});
                }
            }
        }
        float dt=std::min(clock.restart().asSeconds(),.04f);
        if(!ended) {
            fire-=dt; spawn+=dt; invulnerable-=dt;
            sf::Vector2f move(0,0); float speed=390.f;
            if(sf::Keyboard::isKeyPressed(sf::Keyboard::Key::A)||sf::Keyboard::isKeyPressed(sf::Keyboard::Key::Left)) move.x-=speed*dt;
            if(sf::Keyboard::isKeyPressed(sf::Keyboard::Key::D)||sf::Keyboard::isKeyPressed(sf::Keyboard::Key::Right)) move.x+=speed*dt;
            if(sf::Keyboard::isKeyPressed(sf::Keyboard::Key::W)||sf::Keyboard::isKeyPressed(sf::Keyboard::Key::Up)) move.y-=speed*dt;
            if(sf::Keyboard::isKeyPressed(sf::Keyboard::Key::S)||sf::Keyboard::isKeyPressed(sf::Keyboard::Key::Down)) move.y+=speed*dt;
            player.move(move);
            auto p=player.getPosition();
            player.setPosition({std::clamp(p.x,52.f,static_cast<float>(W)-52.f),std::clamp(p.y,240.f,static_cast<float>(H)-55.f)});

            if(sf::Keyboard::isKeyPressed(sf::Keyboard::Key::Space)&&fire<=0.f) {
                Shot s{sf::Sprite(bulletTex)};
                s.sprite.setOrigin({14.f,26.f}); s.sprite.setPosition({player.getPosition().x,player.getPosition().y-52.f});
                shots.push_back(s); fire=.16f;
                if(audioReady) shootSound.play();
            }
            float interval=std::max(.32f,.9f-(wave-1)*.07f);
            if(spawn>=interval) {
                Foe e{sf::Sprite(enemyTex)};
                e.sprite.setOrigin({45.f,40.f});
                e.sprite.setPosition({55.f+static_cast<float>(std::rand()%(W-110)), -45.f});
                e.speed=145.f+wave*18.f;
                foes.push_back(e); spawn=0.f;
            }
            for(auto& s:shots) s.sprite.move({0,-s.speed*dt});
            for(auto& e:foes) e.sprite.move({0,e.speed*dt});

            for(auto& e:foes) for(auto& s:shots) {
                if(e.hp>0 && e.sprite.getGlobalBounds().findIntersection(s.sprite.getGlobalBounds())) {
                    e.hp=0; s.sprite.setPosition({-200,-200}); score+=10;
                    if(audioReady) boomSound.play();
                }
            }
            for(auto& e:foes) if(e.hp>0 &&
                (e.sprite.getGlobalBounds().findIntersection(player.getGlobalBounds()) || e.sprite.getPosition().y>H+30)) {
                e.hp=0; --lives; invulnerable=1.2f;
                if(lives<=0) ended=true;
            }
            std::erase_if(shots,[](auto& s){return s.sprite.getPosition().y < -60;});
            std::erase_if(foes,[](auto& e){return e.hp<=0 || e.sprite.getPosition().y>H+80;});
            wave=1+score/250;
        }

        window.clear();
        window.draw(background);
        window.draw(title);
        window.draw(subtitle);
        for(auto& s:shots) window.draw(s.sprite);
        for(auto& e:foes) window.draw(e.sprite);
        if(invulnerable<=0.f || static_cast<int>(invulnerable*12)%2==0) window.draw(player);

        hud.setString("SCORE  "+std::to_string(score)+"     LIVES  "+std::to_string(lives)+"     WAVE  "+std::to_string(wave));
        hud.setPosition({24.f,130.f}); window.draw(hud);
        hpBar.setPosition({W-205.f,140.f}); window.draw(hpBar);
        if(ended) {
            sf::RectangleShape panel({620.f,180.f});
            panel.setOrigin({310.f,90.f}); panel.setPosition({W/2.f,H/2.f});
            panel.setFillColor(sf::Color(12,15,38,235));
            panel.setOutlineColor(sf::Color(100,210,255)); panel.setOutlineThickness(2);
            window.draw(panel);
            gameOverText.setString("MISSION FAILED\nFinal score: "+std::to_string(score)+"\nPress ENTER to play again");
            gameOverText.setCharacterSize(30); gameOverText.setFillColor(sf::Color::White);
            gameOverText.setPosition({260.f,265.f}); window.draw(gameOverText);
        }
        window.display();
    }
}
