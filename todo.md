# TODO

## 1

Check why the demo `./demos/restore_destroy.html` is not working. What was it supposed to do? :D

## 2

The `demos` folder was created for demoing different modes of using this library, but also to test things locally before releasing any change. 
- Check if this set of demos is included in the tests (playwright) that we run locally before releasing
- Check if they are run in multiple browsers: Chrome, Safari and Firefox. If not, come up with an idea of how we could do that (is using a CLI-scripted version of Chrome Dev Tools for Agents a good idea?).

## 2.1 

About the tests we run from the `tests` folder
- do they still make sense?
- are they incomplete? if yes, what would it take to complete the set?
- would it make sense to create more unit tests? 
- do the set of tests we run with Playwright cover all the cases of the API?
- should we create more Playwright tests to cover all cases of the `demos` folder?

# 2.2

Add more tests (to choose between unit tests or e2e tests depending on the case) to cover:

- `autoinitialize`
- `purge`
- `reveal`

# 3

I coded this project manually over the last 10 years, could you analyze the code and find what' odd and what could be modernized?

# 4

The release process is still manual: I have to manually update the version in different points, push a git tag, and do all the things that you can find in the following block of code which is my personal of things I had to do manually to release a new version.

```
HOW TO RELEASE LAZYLOAD

Start
- Decide the new {{version number}}
- Git flow release start
- Update version in package.json
- Run npm install to also update the package-lock
- Check the TODO.md file, anything else to do? Needs to be updated?

Build and test
- Run npm outdated and eventually npm update
- New playwright version? Run npx playwright install 
- Run npx update-browserslist-db@latest
- Run npm run build && npm run test
- Test manually some of the demos with the network panel open
- Do you have time to add some test cases to Jest?
- Do you have time to add some test cases to Playwright?
- Is something broken? Run npm run dev (watch mode) and fix

Update information
- Document the changed properties in the README.md
- Update CHANGELOG.md with new version info
- Update README.md with new version numbers
- Commit Releasing {{version number}}

Make it public
- Git flow release finish (no tag message)
- Run git checkout master && npm publish
    - Authenticate via the browser entering the security code from the iPhone (copy there, paste here)
- Update the website: git checkout gh-pages && git merge master && git fetch && git push
- Create a new release on GitHub with notes from the CHANGELOG.md file
- Eventually update blog post lazy-load-responsive-images-in-2020-srcset-sizes-picture-webp
```

I would like to automate this process by delegating everything that could be delegated to the GitHub CI, and everything that cannot run in the CI in an agent skill that would take care of the rest for me.


## To consider

- Consider creating a subset of options and defaults for the static `load` method, and document it
- [Edge case] When `cancel_on_exit` is `false`, unobserve elements as soon as they start loading (as of before 15.2.0).