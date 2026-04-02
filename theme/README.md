# Welcome to your site's custom theme files!

This theme was developed with accessibility, performance, and ease of editing with your custom design as priorities.

Please note that editing the assets, modules, and templates contained in this theme folder directly within the HubSpot Design Manager is *not* recommended. The source for these files is maintained separately. That means that:

- Any edits you make are at risk of being accidentally overwritten at a later date. HubSpot does keep its own version history, so any accidental overwrites can always be fixed, but it's better to avoid the problem in the first place.
- Many of the files that live here in the Design Manager were created using other source files and processed to improve performance and browser compatibility. As a result, the CSS and JavaScript files in the theme were not really intended to be edited directly.

So, what should you do if you find yourself wanting to edit the files in here?

- For modules, double check the module options and your provided documentation. The thing you want to do may already be an option!
- Contact support or your account manager. They will be able to either help you work with the modules, or they can get a quote for custom development.
- You can always create files outside of the theme and include *those* in your pages instead:
    - For CSS files:
        1. Create the file in the Design Manager UI.
        2. On the page you want to include it, navigate to Settings > Advanced options > Stylesheets > Page stylesheets > Attach a stylesheet. Find your custom stylesheet in the list and add it in every page where you require it.
    - For JavaScript files:
        1. Create the file in the Design Manager UI.
        2. Right click on the file in the left panel and click on "Copy public URL"
        3. On the page you want to include it, navigate to Settings > Advanced options > Additional code snippets. In the "Footer HTML" section, paste the following:
        <script src="{{ get_asset_url('your-script.js') }}"></script>
        Replacing the stuff between the curly braces ({{ }}) with what you copied from the Design Manager.
    - For modules:
        1. Create a new module in the Design Manager UI.
        2. You should be able find your module on any drag-and-drop page (such as the "Basic Page" template) under the "All modules" section of the editor.

Note that we cannot guarantee compatibility with any custom code! If you make any edits to the theme files, please also make your account manager aware so that the developers can make sure they are accounting for/incorporating your customizations/revisions.

Don't hesitate to reach out with any questions!
